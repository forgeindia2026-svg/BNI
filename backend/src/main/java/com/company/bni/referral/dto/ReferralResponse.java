package com.company.bni.referral.dto;

import com.company.bni.referral.Referral;
import com.company.bni.referral.ReferralStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ReferralResponse(
        UUID id,
        String referralNumber,
        UUID chapterId,
        String chapterName,
        UUID referringMemberId,
        String referringMemberName,
        UUID recipientMemberId,
        String recipientMemberName,
        String recipientBusinessName,
        String recipientCategoryName,
        String customerName,
        String customerPhone,
        String customerEmail,
        String requirement,
        String description,
        BigDecimal estimatedValue,
        BigDecimal quotedValue,
        String preferredContactTime,
        String notes,
        ReferralStatus status,
        boolean customerConsentGiven,
        Instant customerSubmittedAt,
        String publicReferralToken,
        Instant createdAt,
        Instant updatedAt
) {
    public static ReferralResponse from(Referral r, String rawToken) {
        return fromForViewer(r, rawToken, true);
    }

    public static ReferralResponse fromForViewer(Referral r, String rawToken, boolean canSeeCustomerContact) {
        String safeName = canSeeCustomerContact
                ? r.getCustomerName()
                : (r.getCustomerSubmittedAt() != null ? "Lead Submitted (Private)" : null);
        String safePhone = canSeeCustomerContact ? r.getCustomerPhone() : null;
        String safeEmail = canSeeCustomerContact ? r.getCustomerEmail() : null;
        String safeDesc = canSeeCustomerContact ? r.getDescription() : null;
        return new ReferralResponse(
                r.getId(),
                r.getReferralNumber(),
                r.getChapter().getId(),
                r.getChapter().getName(),
                r.getReferringMember().getId(),
                r.getReferringMember().getUser().getFullName(),
                r.getRecipientMember().getId(),
                r.getRecipientMember().getUser().getFullName(),
                r.getRecipientMember().getBusinessName(),
                r.getRecipientMember().getCategory().getName(),
                safeName,
                safePhone,
                safeEmail,
                r.getRequirement(),
                safeDesc,
                r.getEstimatedValue(),
                r.getQuotedValue(),
                r.getPreferredContactTime(),
                r.getNotes(),
                r.getStatus(),
                r.isCustomerConsentGiven(),
                r.getCustomerSubmittedAt(),
                rawToken,
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }
}
