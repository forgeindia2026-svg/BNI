package com.company.bni.chapter;

import com.company.bni.chapter.dto.ChapterRequest;
import com.company.bni.chapter.dto.ChapterResponse;
import com.company.bni.common.exception.BusinessException;
import com.company.bni.common.exception.ResourceNotFoundException;
import com.company.bni.region.Region;
import com.company.bni.region.RegionAdminAssignmentRepository;
import com.company.bni.region.RegionRepository;
import com.company.bni.region.RegionService;
import com.company.bni.region.RegionStatus;
import com.company.bni.security.CustomUserDetails;
import com.company.bni.user.Role;
import com.company.bni.user.RoleName;
import com.company.bni.user.RoleRepository;
import com.company.bni.user.User;
import com.company.bni.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ChapterService {

    private final ChapterRepository chapterRepository;
    private final ChapterAdminAssignmentRepository assignmentRepository;
    private final RegionAdminAssignmentRepository regionAdminAssignmentRepository;
    private final RegionRepository regionRepository;
    private final RegionService regionService;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public ChapterService(ChapterRepository chapterRepository,
                          ChapterAdminAssignmentRepository assignmentRepository,
                          RegionAdminAssignmentRepository regionAdminAssignmentRepository,
                          RegionRepository regionRepository,
                          RegionService regionService,
                          UserRepository userRepository,
                          RoleRepository roleRepository) {
        this.chapterRepository = chapterRepository;
        this.assignmentRepository = assignmentRepository;
        this.regionAdminAssignmentRepository = regionAdminAssignmentRepository;
        this.regionRepository = regionRepository;
        this.regionService = regionService;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    @Transactional
    public ChapterResponse create(ChapterRequest request) {
        Region region;
        if (request.regionId() != null) {
            region = regionService.findByIdOrThrow(request.regionId());
            if (region.getStatus() != RegionStatus.ACTIVE) {
                throw new BusinessException("Cannot create chapter under a non-active region", HttpStatus.BAD_REQUEST);
            }
        } else {
            region = regionRepository.findAllByOrderByNameAsc().stream()
                    .filter(r -> r.getStatus() == RegionStatus.ACTIVE)
                    .findFirst()
                    .orElseGet(() -> {
                        Region def = new Region();
                        def.setName("Default Region");
                        def.setCode("DEFAULT");
                        def.setStatus(RegionStatus.ACTIVE);
                        return regionRepository.save(def);
                    });
        }

        String code;
        if (request.code() != null && !request.code().isBlank()) {
            code = request.code().trim().toUpperCase();
            if (chapterRepository.existsByCodeIgnoreCase(code)) {
                throw new BusinessException("Chapter code already exists: " + code, HttpStatus.CONFLICT);
            }
        } else {
            code = generateChapterCode(request.name());
        }
        Chapter chapter = new Chapter();
        chapter.setRegion(region);
        chapter.setName(request.name().trim());
        chapter.setCode(code);
        chapter.setLocation(request.location());
        chapter.setDescription(request.description());
        chapter.setCapacity(request.capacity() != null ? request.capacity() : 100);
        chapter.setCategoryExclusivityEnabled(
                request.categoryExclusivityEnabled() != null ? request.categoryExclusivityEnabled() : true
        );
        chapter.setStatus(ChapterStatus.ACTIVE);
        return ChapterResponse.from(chapterRepository.save(chapter));
    }

    @Transactional(readOnly = true)
    public List<ChapterResponse> listForUser(UUID regionId, CustomUserDetails principal) {
        if (hasRole(principal, "ROLE_SUPER_ADMIN")) {
            List<Chapter> chapters = regionId != null
                    ? chapterRepository.findByRegionIdOrderByNameAsc(regionId)
                    : chapterRepository.findAllByOrderByNameAsc();
            return chapters.stream().map(ChapterResponse::from).toList();
        }
        if (hasRole(principal, "ROLE_REGION_ADMIN")) {
            List<UUID> assignedRegionIds = regionAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getRegion().getId()).toList();
            if (assignedRegionIds.isEmpty()) return List.of();
            if (regionId != null && !assignedRegionIds.contains(regionId)) {
                throw new AccessDeniedException("Not authorised for this region");
            }
            List<UUID> filterIds = regionId != null ? List.of(regionId) : assignedRegionIds;
            return chapterRepository.findByRegionIdInOrderByNameAsc(filterIds).stream()
                    .map(ChapterResponse::from)
                    .toList();
        }
        // CHAPTER_ADMIN
        return assignmentRepository.findByUserId(principal.getUserId()).stream()
                .map(a -> ChapterResponse.from(a.getChapter()))
                .toList();
    }

    @Transactional(readOnly = true)
    public ChapterResponse getById(UUID chapterId, CustomUserDetails principal) {
        Chapter chapter = findByIdOrThrow(chapterId);
        verifyChapterReadAccess(chapter, principal);
        return ChapterResponse.from(chapter);
    }

    @Transactional
    public ChapterResponse update(UUID chapterId, ChapterRequest request) {
        Chapter chapter = findByIdOrThrow(chapterId);
        if (request.code() != null && !request.code().isBlank()) {
            String newCode = request.code().trim().toUpperCase();
            if (!chapter.getCode().equalsIgnoreCase(newCode) && chapterRepository.existsByCodeIgnoreCase(newCode)) {
                throw new BusinessException("Chapter code already exists: " + newCode, HttpStatus.CONFLICT);
            }
            chapter.setCode(newCode);
        }
        if (request.regionId() != null && !chapter.getRegion().getId().equals(request.regionId())) {
            Region newRegion = regionService.findByIdOrThrow(request.regionId());
            if (newRegion.getStatus() != RegionStatus.ACTIVE) {
                throw new BusinessException("Target region must be active", HttpStatus.BAD_REQUEST);
            }
            chapter.setRegion(newRegion);
        }
        chapter.setName(request.name().trim());
        chapter.setLocation(request.location());
        chapter.setDescription(request.description());
        if (request.capacity() != null) {
            chapter.setCapacity(request.capacity());
        }
        if (request.categoryExclusivityEnabled() != null) {
            chapter.setCategoryExclusivityEnabled(request.categoryExclusivityEnabled());
        }
        return ChapterResponse.from(chapterRepository.save(chapter));
    }

    private String generateChapterCode(String name) {
        String base = name.trim().toUpperCase().replaceAll("[^A-Z0-9]+", "-").replaceAll("^-|-$", "");
        if (base.isEmpty()) base = "CHAPTER";
        if (base.length() > 28) base = base.substring(0, 28);
        String candidate = base;
        int suffix = 1;
        while (chapterRepository.existsByCodeIgnoreCase(candidate)) {
            candidate = base + "-" + (++suffix);
        }
        return candidate;
    }

    @Transactional
    public ChapterResponse updateStatus(UUID chapterId, ChapterStatus status) {
        Chapter chapter = findByIdOrThrow(chapterId);
        chapter.setStatus(status);
        return ChapterResponse.from(chapterRepository.save(chapter));
    }

    @Transactional
    public void assignAdmin(UUID chapterId, UUID userId) {
        Chapter chapter = findByIdOrThrow(chapterId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (assignmentRepository.existsByChapterIdAndUserId(chapterId, userId)) {
            throw new BusinessException("User is already assigned as Chapter Admin", HttpStatus.CONFLICT);
        }
        Role chapterAdminRole = roleRepository.findByName(RoleName.CHAPTER_ADMIN)
                .orElseThrow(() -> new IllegalStateException("CHAPTER_ADMIN role missing"));
        user.getRoles().add(chapterAdminRole);
        userRepository.save(user);

        ChapterAdminAssignment assignment = new ChapterAdminAssignment();
        assignment.setChapter(chapter);
        assignment.setUser(user);
        assignmentRepository.save(assignment);
    }

    public Chapter findByIdOrThrow(UUID chapterId) {
        return chapterRepository.findById(chapterId)
                .orElseThrow(() -> new ResourceNotFoundException("Chapter not found"));
    }

    private void verifyChapterReadAccess(Chapter chapter, CustomUserDetails principal) {
        if (hasRole(principal, "ROLE_SUPER_ADMIN")) return;
        if (hasRole(principal, "ROLE_REGION_ADMIN") &&
                regionAdminAssignmentRepository.existsByRegionIdAndUserId(chapter.getRegion().getId(), principal.getUserId())) {
            return;
        }
        if (hasRole(principal, "ROLE_CHAPTER_ADMIN") &&
                assignmentRepository.existsByChapterIdAndUserId(chapter.getId(), principal.getUserId())) {
            return;
        }
        throw new AccessDeniedException("Not authorised to access this chapter");
    }

    private boolean hasRole(CustomUserDetails principal, String role) {
        return principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role));
    }
}
