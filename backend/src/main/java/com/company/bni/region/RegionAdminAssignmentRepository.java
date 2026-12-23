package com.company.bni.region;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RegionAdminAssignmentRepository extends JpaRepository<RegionAdminAssignment, UUID> {
    List<RegionAdminAssignment> findByUserId(UUID userId);
    boolean existsByRegionIdAndUserId(UUID regionId, UUID userId);
}
