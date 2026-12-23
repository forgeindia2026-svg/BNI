package com.company.bni.media;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface MediaStoryRepository extends JpaRepository<MediaStory, UUID> {
    List<MediaStory> findByExpiresAtAfterOrderByCreatedAtDesc(Instant now);
}
