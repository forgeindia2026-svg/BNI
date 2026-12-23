package com.company.bni.referral.dto;

import com.company.bni.referral.ReferralFollowup;
import com.company.bni.referral.ReferralStatus;
import com.company.bni.referral.ReferralStatusHistory;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ReferralDetailResponse(
        ReferralResponse referral,
        boolean canManage,
        List<StatusHistoryItem> statusHistory,
        List<FollowupItem> followups
) {
    public record StatusHistoryItem(
            UUID id,
            ReferralStatus oldStatus,
            ReferralStatus newStatus,
            String comment,
            UUID updatedBy,
            Instant createdAt
    ) {
        public static StatusHistoryItem from(ReferralStatusHistory h) {
            return new StatusHistoryItem(
                    h.getId(), h.getOldStatus(), h.getNewStatus(), h.getComment(), h.getUpdatedBy(), h.getCreatedAt()
            );
        }
    }

    public record FollowupItem(
            UUID id,
            Instant dueAt,
            String note,
            Instant completedAt,
            Instant createdAt
    ) {
        public static FollowupItem from(ReferralFollowup f) {
            return new FollowupItem(f.getId(), f.getDueAt(), f.getNote(), f.getCompletedAt(), f.getCreatedAt());
        }
    }
}
