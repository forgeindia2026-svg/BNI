package com.company.bni.media;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface MediaPostRepository extends JpaRepository<MediaPost, UUID> {
    List<MediaPost> findAllByOrderByCreatedAtDesc();
    List<MediaPost> findByPostTypeOrderByCreatedAtDesc(String postType);
    List<MediaPost> findByIdInOrderByCreatedAtDesc(List<UUID> ids);
}
