package com.company.bni.media;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface MediaPostCommentRepository extends JpaRepository<MediaPostComment, UUID> {
    List<MediaPostComment> findByPostIdOrderByCreatedAtAsc(UUID postId);
    long countByPostId(UUID postId);
}
