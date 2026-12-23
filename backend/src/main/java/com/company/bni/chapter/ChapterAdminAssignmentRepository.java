package com.company.bni.chapter;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ChapterAdminAssignmentRepository extends JpaRepository<ChapterAdminAssignment, UUID> {
    List<ChapterAdminAssignment> findByUserId(UUID userId);
    boolean existsByChapterIdAndUserId(UUID chapterId, UUID userId);
}
