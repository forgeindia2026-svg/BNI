package com.company.bni.referral.dto;

public record PublicReferralProfileResponse(
        String referralNumber,
        String recipientName,
        String businessName,
        String categoryName,
        String chapterName,
        String businessDescription,
        String serviceArea,
        String website,
        String requirement,
        boolean alreadySubmitted
) {}
