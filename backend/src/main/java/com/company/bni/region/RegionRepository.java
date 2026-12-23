package com.company.bni.region;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RegionRepository extends JpaRepository<Region, UUID> {
    boolean existsByCodeIgnoreCase(String code);
    List<Region> findAllByOrderByNameAsc();
}
