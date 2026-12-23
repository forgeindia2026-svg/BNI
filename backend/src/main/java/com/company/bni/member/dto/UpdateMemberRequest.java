package com.company.bni.member.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record UpdateMemberRequest(
        UUID categoryId,
        @NotBlank(message = "Business name is required")
        @Size(max = 200)
        String businessName,
        @Size(max = 1000)
        String businessDescription,
        @Size(max = 255)
        String website,
        @Size(max = 500)
        String address,
        @Size(max = 255)
        String serviceArea,
        @Size(max = 500)
        String changeReason
) {}
