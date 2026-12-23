package com.company.bni.conversion.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SubmitConversionRequest(
        @NotNull(message = "Closed business value is required")
        @DecimalMin(value = "0.01", message = "Closed business value must be positive")
        BigDecimal closedBusinessValue,
        @DecimalMin(value = "0.00", message = "Collected amount cannot be negative")
        BigDecimal collectedAmount,
        @NotNull(message = "Conversion date is required")
        LocalDate conversionDate,
        @Size(max = 150)
        String customerReference,
        @Size(max = 1000)
        String notes
) {}
