package com.company.bni.media;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MediaPostSaveRepository extends JpaRepository<MediaPostSave, UUID> {
    boolean existsByPostIdAndUserId(UUID postId, UUID userId);
    Optional<MediaPostSave> findByPostIdAndUserId(UUID postId, UUID userId);
    List<MediaPostSave> findByUserIdOrderByCreatedAtDesc(UUID userId);
}
