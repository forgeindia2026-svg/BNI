package com.company.bni.chapter.dto;

import com.company.bni.chapter.Chapter;
import com.company.bni.chapter.ChapterStatus;

import java.time.Instant;
import java.util.UUID;

public record ChapterResponse(
        UUID id,
        UUID regionId,
        String regionName,
        String name,
        String code,
        String location,
        String description,
        int capacity,
        boolean categoryExclusivityEnabled,
        ChapterStatus status,
        Instant createdAt
) {
    public static ChapterResponse from(Chapter chapter) {
        return new ChapterResponse(
                chapter.getId(),
                chapter.getRegion().getId(),
                chapter.getRegion().getName(),
                chapter.getName(),
                chapter.getCode(),
                chapter.getLocation(),
                chapter.getDescription(),
                chapter.getCapacity(),
                chapter.isCategoryExclusivityEnabled(),
                chapter.getStatus(),
                chapter.getCreatedAt()
        );
    }
}
