package com.company.bni.region.dto;

import com.company.bni.region.Region;
import com.company.bni.region.RegionStatus;

import java.time.Instant;
import java.util.UUID;

public record RegionResponse(
        UUID id,
        String name,
        String code,
        String description,
        RegionStatus status,
        Instant createdAt
) {
    public static RegionResponse from(Region region) {
        return new RegionResponse(
                region.getId(),
                region.getName(),
                region.getCode(),
                region.getDescription(),
                region.getStatus(),
                region.getCreatedAt()
        );
    }
}
