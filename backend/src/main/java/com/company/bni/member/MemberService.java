package com.company.bni.member;

import com.company.bni.category.BusinessCategory;
import com.company.bni.category.CategoryService;
import com.company.bni.category.CategoryStatus;
import com.company.bni.chapter.Chapter;
import com.company.bni.chapter.ChapterAdminAssignmentRepository;
import com.company.bni.chapter.ChapterRepository;
import com.company.bni.chapter.ChapterService;
import com.company.bni.chapter.ChapterStatus;
import com.company.bni.common.exception.BusinessException;
import com.company.bni.common.exception.ResourceNotFoundException;
import com.company.bni.member.dto.CreateMemberRequest;
import com.company.bni.member.dto.MemberResponse;
import com.company.bni.member.dto.UpdateMemberRequest;
import com.company.bni.region.RegionAdminAssignmentRepository;
import com.company.bni.region.RegionStatus;
import com.company.bni.security.CustomUserDetails;
import com.company.bni.user.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.UUID;

@Service
public class MemberService {

    private final MemberRepository memberRepository;
    private final MembershipHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final ChapterService chapterService;
    private final ChapterRepository chapterRepository;
    private final ChapterAdminAssignmentRepository chapterAdminAssignmentRepository;
    private final RegionAdminAssignmentRepository regionAdminAssignmentRepository;
    private final CategoryService categoryService;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom random = new SecureRandom();

    public MemberService(MemberRepository memberRepository,
                         MembershipHistoryRepository historyRepository,
                         UserRepository userRepository,
                         RoleRepository roleRepository,
                         ChapterService chapterService,
                         ChapterRepository chapterRepository,
                         ChapterAdminAssignmentRepository chapterAdminAssignmentRepository,
                         RegionAdminAssignmentRepository regionAdminAssignmentRepository,
                         CategoryService categoryService,
                         PasswordEncoder passwordEncoder) {
        this.memberRepository = memberRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.chapterService = chapterService;
        this.chapterRepository = chapterRepository;
        this.chapterAdminAssignmentRepository = chapterAdminAssignmentRepository;
        this.regionAdminAssignmentRepository = regionAdminAssignmentRepository;
        this.categoryService = categoryService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public MemberResponse create(CreateMemberRequest request, CustomUserDetails actor) {
        Chapter chapter = chapterService.findByIdOrThrow(request.chapterId());
        verifyChapterAdminAccess(chapter, actor);

        if (chapter.getStatus() != ChapterStatus.ACTIVE || chapter.getRegion().getStatus() != RegionStatus.ACTIVE) {
            throw new BusinessException("Chapter and its region must be active to onboard members");
        }

        long activeCount = memberRepository.countByChapterIdAndStatus(chapter.getId(), MemberStatus.ACTIVE);
        if (activeCount >= chapter.getCapacity()) {
            throw new BusinessException("Chapter has reached maximum capacity of " + chapter.getCapacity());
        }

        BusinessCategory category;
        if (request.categoryId() != null) {
            category = categoryService.findByIdOrThrow(request.categoryId());
            if (category.getStatus() != CategoryStatus.ACTIVE) {
                throw new BusinessException("Selected business category is inactive");
            }
        } else if (request.customCategoryName() != null && !request.customCategoryName().isBlank()) {
            category = categoryService.findOrCreateActive(request.customCategoryName());
        } else {
            throw new BusinessException("Please select a business category or enter a new category name");
        }

        if (chapter.isCategoryExclusivityEnabled() &&
                memberRepository.existsByChapterIdAndCategoryIdAndStatus(chapter.getId(), category.getId(), MemberStatus.ACTIVE)) {
            throw new BusinessException("Category '" + category.getName() + "' is already taken in this chapter", HttpStatus.CONFLICT);
        }

        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessException("Email is already registered", HttpStatus.CONFLICT);
        }
        String mobile = request.mobile() != null && !request.mobile().isBlank() ? request.mobile().trim() : null;
        if (mobile != null && userRepository.existsByMobile(mobile)) {
            throw new BusinessException("Mobile number is already registered", HttpStatus.CONFLICT);
        }

        Role memberRole = roleRepository.findByName(RoleName.BUSINESS_MEMBER)
                .orElseThrow(() -> new IllegalStateException("BUSINESS_MEMBER role missing"));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setMobile(mobile);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setStatus(UserStatus.ACTIVE);
        user.getRoles().add(memberRole);
        user = userRepository.save(user);

        Member member = new Member();
        member.setUser(user);
        member.setChapter(chapter);
        member.setCategory(category);
        member.setMembershipCode(generateMembershipCode(chapter.getCode()));
        member.setBusinessName(request.businessName().trim());
        member.setBusinessDescription(request.businessDescription());
        member.setWebsite(request.website());
        member.setAddress(request.address());
        member.setServiceArea(request.serviceArea());
        member.setProfilePhotoUrl(request.profilePhotoUrl());
        member.setStatus(MemberStatus.ACTIVE);
        member = memberRepository.save(member);

        historyRepository.save(new MembershipHistory(
                member.getId(), null, chapter.getId(), null, category.getId(),
                "Initial onboarding", actor.getUserId()
        ));

        return MemberResponse.from(member);
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> searchDirectory(UUID chapterId, UUID categoryId, MemberStatus status,
                                                String search, CustomUserDetails principal) {
        String normalizedSearch = (search != null && !search.isBlank()) ? search.trim().toLowerCase() : null;

        List<Member> baseMembers;
        MemberStatus effectiveStatus = status;

        if (hasRole(principal, "ROLE_SUPER_ADMIN")) {
            baseMembers = chapterId != null
                    ? memberRepository.findByChapterIdsWithDetails(List.of(chapterId))
                    : memberRepository.findAllWithDetails();
        } else if (hasRole(principal, "ROLE_REGION_ADMIN")) {
            List<UUID> regionIds = regionAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getRegion().getId()).toList();
            if (regionIds.isEmpty()) return List.of();
            List<UUID> allowedChapterIds = chapterRepository.findByRegionIdInOrderByNameAsc(regionIds)
                    .stream().map(Chapter::getId).toList();
            if (allowedChapterIds.isEmpty()) return List.of();
            if (chapterId != null && !allowedChapterIds.contains(chapterId)) {
                throw new AccessDeniedException("Not authorised for this chapter");
            }
            List<UUID> filterIds = chapterId != null ? List.of(chapterId) : allowedChapterIds;
            baseMembers = memberRepository.findByChapterIdsWithDetails(filterIds);
        } else if (hasRole(principal, "ROLE_CHAPTER_ADMIN")) {
            List<UUID> allowedChapterIds = chapterAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getChapter().getId()).toList();
            if (allowedChapterIds.isEmpty()) return List.of();
            if (chapterId != null && !allowedChapterIds.contains(chapterId)) {
                throw new AccessDeniedException("Not authorised for this chapter");
            }
            List<UUID> filterIds = chapterId != null ? List.of(chapterId) : allowedChapterIds;
            baseMembers = memberRepository.findByChapterIdsWithDetails(filterIds);
        } else {
            // BUSINESS_MEMBER: scoped to their own chapter and active members
            Member self = memberRepository.findByUserId(principal.getUserId())
                    .orElseThrow(() -> new AccessDeniedException("Member profile not found"));
            UUID ownChapterId = self.getChapter().getId();
            if (chapterId != null && !chapterId.equals(ownChapterId)) {
                throw new AccessDeniedException("Not authorised to view another chapter's directory");
            }
            effectiveStatus = MemberStatus.ACTIVE;
            baseMembers = memberRepository.findByChapterIdsWithDetails(List.of(ownChapterId));
        }

        final MemberStatus targetStatus = effectiveStatus;
        return baseMembers.stream()
                .filter(m -> categoryId == null || m.getCategory().getId().equals(categoryId))
                .filter(m -> targetStatus == null || m.getStatus() == targetStatus)
                .filter(m -> normalizedSearch == null
                        || m.getUser().getFullName().toLowerCase().contains(normalizedSearch)
                        || m.getBusinessName().toLowerCase().contains(normalizedSearch)
                        || m.getCategory().getName().toLowerCase().contains(normalizedSearch))
                .map(MemberResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public MemberResponse getById(UUID memberId, CustomUserDetails principal) {
        Member member = findByIdOrThrow(memberId);
        verifyMemberReadAccess(member, principal);
        return MemberResponse.from(member);
    }

    @Transactional
    public MemberResponse update(UUID memberId, UpdateMemberRequest request, CustomUserDetails actor) {
        Member member = findByIdOrThrow(memberId);
        boolean isSelf = member.getUser().getId().equals(actor.getUserId());
        boolean isAdmin = hasRole(actor, "ROLE_SUPER_ADMIN") ||
                (hasRole(actor, "ROLE_CHAPTER_ADMIN") &&
                        chapterAdminAssignmentRepository.existsByChapterIdAndUserId(member.getChapter().getId(), actor.getUserId()));

        if (!isSelf && !isAdmin) {
            throw new AccessDeniedException("Not authorised to update this member");
        }

        if (request.categoryId() != null && !request.categoryId().equals(member.getCategory().getId())) {
            if (!isAdmin) {
                throw new AccessDeniedException("Only an admin can change business category");
            }
            BusinessCategory newCategory = categoryService.findByIdOrThrow(request.categoryId());
            if (newCategory.getStatus() != CategoryStatus.ACTIVE) {
                throw new BusinessException("Selected business category is inactive");
            }
            if (member.getChapter().isCategoryExclusivityEnabled() &&
                    memberRepository.existsByChapterIdAndCategoryIdAndStatusAndIdNot(
                            member.getChapter().getId(), newCategory.getId(), MemberStatus.ACTIVE, member.getId())) {
                throw new BusinessException("Category '" + newCategory.getName() + "' is already taken in this chapter", HttpStatus.CONFLICT);
            }
            UUID oldCategoryId = member.getCategory().getId();
            member.setCategory(newCategory);
            historyRepository.save(new MembershipHistory(
                    member.getId(), member.getChapter().getId(), member.getChapter().getId(),
                    oldCategoryId, newCategory.getId(),
                    request.changeReason() != null ? request.changeReason() : "Category updated",
                    actor.getUserId()
            ));
        }

        if (isAdmin) {
            User memberUser = member.getUser();
            boolean userChanged = false;
            if (request.fullName() != null && !request.fullName().isBlank()) {
                memberUser.setFullName(request.fullName().trim());
                userChanged = true;
            }
            if (request.email() != null && !request.email().isBlank()) {
                String nextEmail = request.email().trim().toLowerCase();
                if (!nextEmail.equalsIgnoreCase(memberUser.getEmail()) && userRepository.existsByEmailIgnoreCase(nextEmail)) {
                    throw new BusinessException("Email is already registered", HttpStatus.CONFLICT);
                }
                memberUser.setEmail(nextEmail);
                userChanged = true;
            }
            if (request.mobile() != null) {
                String nextMobile = request.mobile().isBlank() ? null : request.mobile().trim();
                if (nextMobile != null && !nextMobile.equals(memberUser.getMobile()) && userRepository.existsByMobile(nextMobile)) {
                    throw new BusinessException("Mobile number is already registered", HttpStatus.CONFLICT);
                }
                memberUser.setMobile(nextMobile);
                userChanged = true;
            }
            if (userChanged) {
                userRepository.save(memberUser);
            }
        }

        member.setBusinessName(request.businessName().trim());
        member.setBusinessDescription(request.businessDescription());
        member.setWebsite(request.website());
        member.setAddress(request.address());
        member.setServiceArea(request.serviceArea());
        return MemberResponse.from(memberRepository.save(member));
    }

    @Transactional
    public MemberResponse updateStatus(UUID memberId, MemberStatus status, CustomUserDetails actor) {
        Member member = findByIdOrThrow(memberId);
        verifyChapterAdminAccess(member.getChapter(), actor);

        if (status == MemberStatus.ACTIVE && member.getStatus() != MemberStatus.ACTIVE) {
            long activeCount = memberRepository.countByChapterIdAndStatus(member.getChapter().getId(), MemberStatus.ACTIVE);
            if (activeCount >= member.getChapter().getCapacity()) {
                throw new BusinessException("Chapter has reached maximum capacity of " + member.getChapter().getCapacity());
            }
            if (member.getChapter().isCategoryExclusivityEnabled() &&
                    memberRepository.existsByChapterIdAndCategoryIdAndStatusAndIdNot(
                            member.getChapter().getId(), member.getCategory().getId(), MemberStatus.ACTIVE, member.getId())) {
                throw new BusinessException("Category '" + member.getCategory().getName() + "' is already taken in this chapter", HttpStatus.CONFLICT);
            }
        }

        member.setStatus(status);
        User user = member.getUser();
        user.setStatus(status == MemberStatus.ACTIVE ? UserStatus.ACTIVE : UserStatus.SUSPENDED);
        userRepository.save(user);
        return MemberResponse.from(memberRepository.save(member));
    }

    @Transactional
    public MemberResponse updatePhoto(UUID memberId, String profilePhotoUrl, CustomUserDetails actor) {
        Member member = findByIdOrThrow(memberId);
        boolean isSelf = member.getUser().getId().equals(actor.getUserId());
        if (!isSelf) {
            verifyChapterAdminAccess(member.getChapter(), actor);
        }
        String sanitized = (profilePhotoUrl != null && !profilePhotoUrl.isBlank()) ? profilePhotoUrl.trim() : null;
        member.setProfilePhotoUrl(sanitized);
        return MemberResponse.from(memberRepository.save(member));
    }

    public Member findByIdOrThrow(UUID memberId) {
        return memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
    }

    private void verifyChapterAdminAccess(Chapter chapter, CustomUserDetails actor) {
        if (hasRole(actor, "ROLE_SUPER_ADMIN")) return;
        if (hasRole(actor, "ROLE_CHAPTER_ADMIN") &&
                chapterAdminAssignmentRepository.existsByChapterIdAndUserId(chapter.getId(), actor.getUserId())) {
            return;
        }
        throw new AccessDeniedException("Not authorised to manage members in this chapter");
    }

    private void verifyMemberReadAccess(Member member, CustomUserDetails principal) {
        if (hasRole(principal, "ROLE_SUPER_ADMIN")) return;
        if (hasRole(principal, "ROLE_REGION_ADMIN") &&
                regionAdminAssignmentRepository.existsByRegionIdAndUserId(member.getChapter().getRegion().getId(), principal.getUserId())) {
            return;
        }
        if (hasRole(principal, "ROLE_CHAPTER_ADMIN") &&
                chapterAdminAssignmentRepository.existsByChapterIdAndUserId(member.getChapter().getId(), principal.getUserId())) {
            return;
        }
        Member self = memberRepository.findByUserId(principal.getUserId()).orElse(null);
        if (self != null && self.getChapter().getId().equals(member.getChapter().getId())) {
            return;
        }
        throw new AccessDeniedException("Not authorised to view this member");
    }

    private String generateMembershipCode(String chapterCode) {
        for (int i = 0; i < 10; i++) {
            int num = 1000 + random.nextInt(9000);
            String candidate = chapterCode + "-" + num;
            if (!memberRepository.existsByMembershipCodeIgnoreCase(candidate)) {
                return candidate;
            }
        }
        return chapterCode + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private boolean hasRole(CustomUserDetails principal, String role) {
        return principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role));
    }
}
