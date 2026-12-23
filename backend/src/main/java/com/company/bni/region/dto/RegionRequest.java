package com.company.bni.region.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegionRequest(
        @NotBlank(message = "Region name is required")
        @Size(max = 150)
        String name,
        @NotBlank(message = "Region code is required")
        @Size(max = 40)
        String code,
        @Size(max = 500)
        String description
) {}
