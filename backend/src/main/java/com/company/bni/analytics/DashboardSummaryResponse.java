package com.company.bni.analytics;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record DashboardSummaryResponse(
        long totalRegions,
        long totalChapters,
        long totalActiveMembers,
        long referralsGiven,
        long referralsReceived,
        long totalReferrals,
        long openReferrals,
        long convertedReferrals,
        long notConvertedReferrals,
        long pendingVerifications,
        long verifiedConversionsCount,
        BigDecimal totalEstimatedValue,
        BigDecimal totalQuotedValue,
        BigDecimal verifiedClosedBusinessValue,
        BigDecimal totalCollectedAmount,
        double conversionRatePercent,
        List<StatusCount> statusBreakdown,
        List<MonthlyPoint> monthlyTrend,
        List<MemberVolume> memberVolumes
) {
    public record StatusCount(String status, long count) {}
    public record MonthlyPoint(String month, long referralsCount, BigDecimal verifiedValue) {}
    public record MemberVolume(
            UUID memberId,
            String fullName,
            String businessName,
            String categoryName,
            String chapterName,
            String profilePhotoUrl,
            long referralsReceived,
            long referralsGiven,
            long approvedDeals,
            BigDecimal closedBusinessValue,
            BigDecimal collectedAmount
    ) {}
}
