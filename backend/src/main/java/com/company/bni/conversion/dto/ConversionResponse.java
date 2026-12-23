package com.company.bni.conversion.dto;

import com.company.bni.conversion.BusinessConversion;
import com.company.bni.conversion.VerificationStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ConversionResponse(
        UUID id,
        UUID referralId,
        String referralNumber,
        String requirement,
        UUID chapterId,
        String chapterName,
        String referringMemberName,
        String recipientMemberName,
        String recipientBusinessName,
        BigDecimal closedBusinessValue,
        BigDecimal collectedAmount,
        LocalDate conversionDate,
        String customerReference,
        String notes,
        VerificationStatus verificationStatus,
        UUID verifiedBy,
        Instant verifiedAt,
        String rejectionReason,
        Instant createdAt
) {
    public static ConversionResponse from(BusinessConversion c) {
        return new ConversionResponse(
                c.getId(),
                c.getReferral().getId(),
                c.getReferral().getReferralNumber(),
                c.getReferral().getRequirement(),
                c.getReferral().getChapter().getId(),
                c.getReferral().getChapter().getName(),
                c.getReferral().getReferringMember().getUser().getFullName(),
                c.getReferral().getRecipientMember().getUser().getFullName(),
                c.getReferral().getRecipientMember().getBusinessName(),
                c.getClosedBusinessValue(),
                c.getCollectedAmount(),
                c.getConversionDate(),
                c.getCustomerReference(),
                c.getNotes(),
                c.getVerificationStatus(),
                c.getVerifiedBy(),
                c.getVerifiedAt(),
                c.getRejectionReason(),
                c.getCreatedAt()
        );
    }
}
