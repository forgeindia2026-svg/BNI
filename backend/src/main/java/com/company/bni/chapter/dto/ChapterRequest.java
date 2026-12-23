package com.company.bni.chapter.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record ChapterRequest(
        UUID regionId,
        @NotBlank(message = "Chapter name is required")
        @Size(max = 150)
        String name,
        @Size(max = 40)
        String code,
        @Size(max = 255)
        String location,
        @Size(max = 500)
        String description,
        @Min(value = 1, message = "Capacity must be at least 1")
        Integer capacity,
        Boolean categoryExclusivityEnabled
) {}
