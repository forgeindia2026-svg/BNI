package com.company.bni.region.dto;

import com.company.bni.region.RegionStatus;
import jakarta.validation.constraints.NotNull;

public record RegionStatusRequest(
        @NotNull(message = "Status is required")
        RegionStatus status
) {}
