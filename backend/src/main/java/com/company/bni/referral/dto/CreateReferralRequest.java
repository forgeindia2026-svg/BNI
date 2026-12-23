package com.company.bni.referral.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record CreateReferralRequest(
        @NotNull(message = "Recipient member ID is required")
        UUID recipientMemberId,
        @Size(max = 150)
        String customerName,
        @Size(max = 30)
        String customerPhone,
        @Email(message = "Invalid customer email")
        @Size(max = 255)
        String customerEmail,
        @NotBlank(message = "Business requirement is required")
        @Size(max = 255)
        String requirement,
        @Size(max = 2000)
        String description,
        @DecimalMin(value = "0.00", message = "Estimated value cannot be negative")
        BigDecimal estimatedValue,
        @Size(max = 100)
        String preferredContactTime,
        @Size(max = 1000)
        String notes
) {}
