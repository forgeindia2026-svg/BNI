package com.company.bni.media;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface MediaPostLikeRepository extends JpaRepository<MediaPostLike, UUID> {
    long countByPostId(UUID postId);
    boolean existsByPostIdAndUserId(UUID postId, UUID userId);
    Optional<MediaPostLike> findByPostIdAndUserId(UUID postId, UUID userId);
}
