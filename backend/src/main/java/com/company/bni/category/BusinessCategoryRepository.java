package com.company.bni.category;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BusinessCategoryRepository extends JpaRepository<BusinessCategory, UUID> {
    boolean existsByNameIgnoreCase(String name);
    Optional<BusinessCategory> findByNameIgnoreCase(String name);
    List<BusinessCategory> findByStatusOrderByNameAsc(CategoryStatus status);
    List<BusinessCategory> findAllByOrderByNameAsc();
}
