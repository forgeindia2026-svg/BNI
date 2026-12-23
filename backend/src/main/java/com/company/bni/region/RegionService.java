package com.company.bni.region;

import com.company.bni.common.exception.BusinessException;
import com.company.bni.common.exception.ResourceNotFoundException;
import com.company.bni.region.dto.RegionRequest;
import com.company.bni.region.dto.RegionResponse;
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
public class RegionService {

    private final RegionRepository regionRepository;
    private final RegionAdminAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public RegionService(RegionRepository regionRepository,
                         RegionAdminAssignmentRepository assignmentRepository,
                         UserRepository userRepository,
                         RoleRepository roleRepository) {
        this.regionRepository = regionRepository;
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    @Transactional
    public RegionResponse create(RegionRequest request) {
        String code = request.code().trim().toUpperCase();
        if (regionRepository.existsByCodeIgnoreCase(code)) {
            throw new BusinessException("Region code already exists: " + code, HttpStatus.CONFLICT);
        }
        Region region = new Region();
        region.setName(request.name().trim());
        region.setCode(code);
        region.setDescription(request.description());
        region.setStatus(RegionStatus.ACTIVE);
        return RegionResponse.from(regionRepository.save(region));
    }

    @Transactional(readOnly = true)
    public List<RegionResponse> listForUser(CustomUserDetails principal) {
        boolean isSuperAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));
        if (isSuperAdmin) {
            return regionRepository.findAllByOrderByNameAsc().stream()
                    .map(RegionResponse::from)
                    .toList();
        }
        return assignmentRepository.findByUserId(principal.getUserId()).stream()
                .map(a -> RegionResponse.from(a.getRegion()))
                .toList();
    }

    @Transactional(readOnly = true)
    public RegionResponse getById(UUID regionId, CustomUserDetails principal) {
        Region region = findByIdOrThrow(regionId);
        boolean isSuperAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));
        if (!isSuperAdmin && !assignmentRepository.existsByRegionIdAndUserId(regionId, principal.getUserId())) {
            throw new AccessDeniedException("Not authorised to access this region");
        }
        return RegionResponse.from(region);
    }

    @Transactional
    public RegionResponse update(UUID regionId, RegionRequest request) {
        Region region = findByIdOrThrow(regionId);
        String newCode = request.code().trim().toUpperCase();
        if (!region.getCode().equalsIgnoreCase(newCode) && regionRepository.existsByCodeIgnoreCase(newCode)) {
            throw new BusinessException("Region code already exists: " + newCode, HttpStatus.CONFLICT);
        }
        region.setName(request.name().trim());
        region.setCode(newCode);
        region.setDescription(request.description());
        return RegionResponse.from(regionRepository.save(region));
    }

    @Transactional
    public RegionResponse updateStatus(UUID regionId, RegionStatus status) {
        Region region = findByIdOrThrow(regionId);
        region.setStatus(status);
        return RegionResponse.from(regionRepository.save(region));
    }

    @Transactional
    public void assignAdmin(UUID regionId, UUID userId) {
        Region region = findByIdOrThrow(regionId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (assignmentRepository.existsByRegionIdAndUserId(regionId, userId)) {
            throw new BusinessException("User is already assigned as Region Admin", HttpStatus.CONFLICT);
        }
        Role regionAdminRole = roleRepository.findByName(RoleName.REGION_ADMIN)
                .orElseThrow(() -> new IllegalStateException("REGION_ADMIN role missing"));
        user.getRoles().add(regionAdminRole);
        userRepository.save(user);

        RegionAdminAssignment assignment = new RegionAdminAssignment();
        assignment.setRegion(region);
        assignment.setUser(user);
        assignmentRepository.save(assignment);
    }

    public Region findByIdOrThrow(UUID regionId) {
        return regionRepository.findById(regionId)
                .orElseThrow(() -> new ResourceNotFoundException("Region not found"));
    }
}
