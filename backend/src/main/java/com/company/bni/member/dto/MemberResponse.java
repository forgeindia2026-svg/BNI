package com.company.bni.member.dto;

import com.company.bni.member.Member;
import com.company.bni.member.MemberStatus;

import java.time.Instant;
import java.util.UUID;

public record MemberResponse(
        UUID id,
        UUID userId,
        String fullName,
        String email,
        String mobile,
        UUID regionId,
        String regionName,
        UUID chapterId,
        String chapterName,
        UUID categoryId,
        String categoryName,
        String membershipCode,
        String businessName,
        String businessDescription,
        String website,
        String address,
        String serviceArea,
        String profilePhotoUrl,
        MemberStatus status,
        Instant joinedAt
) {
    public static MemberResponse from(Member m) {
        return new MemberResponse(
                m.getId(),
                m.getUser().getId(),
                m.getUser().getFullName(),
                m.getUser().getEmail(),
                m.getUser().getMobile(),
                m.getChapter().getRegion().getId(),
                m.getChapter().getRegion().getName(),
                m.getChapter().getId(),
                m.getChapter().getName(),
                m.getCategory().getId(),
                m.getCategory().getName(),
                m.getMembershipCode(),
                m.getBusinessName(),
                m.getBusinessDescription(),
                m.getWebsite(),
                m.getAddress(),
                m.getServiceArea(),
                m.getProfilePhotoUrl(),
                m.getStatus(),
                m.getJoinedAt()
        );
    }
}
