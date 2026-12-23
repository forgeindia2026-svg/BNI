package com.company.bni.referral.dto;

import com.company.bni.referral.ReferralStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record UpdateReferralStatusRequest(
        @NotNull(message = "Status is required")
        ReferralStatus status,
        @DecimalMin(value = "0.00", message = "Quoted value cannot be negative")
        BigDecimal quotedValue,
        @Size(max = 1000)
        String comment
) {}
