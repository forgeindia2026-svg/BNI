package com.company.bni.referral.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record FollowupRequest(
        @NotNull(message = "Follow-up due date is required")
        Instant dueAt,
        @NotBlank(message = "Follow-up note is required")
        @Size(max = 1000)
        String note
) {}
