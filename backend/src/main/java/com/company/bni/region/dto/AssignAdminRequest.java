package com.company.bni.region.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record AssignAdminRequest(
        @NotNull(message = "User ID is required")
        UUID userId
) {}
