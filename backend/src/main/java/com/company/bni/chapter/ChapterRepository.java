package com.company.bni.chapter;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ChapterRepository extends JpaRepository<Chapter, UUID> {
    boolean existsByCodeIgnoreCase(String code);
    List<Chapter> findByRegionIdOrderByNameAsc(UUID regionId);
    List<Chapter> findByRegionIdInOrderByNameAsc(List<UUID> regionIds);
    List<Chapter> findAllByOrderByNameAsc();
}
