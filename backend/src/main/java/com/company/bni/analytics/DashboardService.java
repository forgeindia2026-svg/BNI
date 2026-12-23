package com.company.bni.analytics;

import com.company.bni.chapter.Chapter;
import com.company.bni.chapter.ChapterAdminAssignmentRepository;
import com.company.bni.chapter.ChapterRepository;
import com.company.bni.conversion.BusinessConversion;
import com.company.bni.conversion.BusinessConversionRepository;
import com.company.bni.conversion.VerificationStatus;
import com.company.bni.member.Member;
import com.company.bni.member.MemberRepository;
import com.company.bni.member.MemberStatus;
import com.company.bni.referral.Referral;
import com.company.bni.referral.ReferralRepository;
import com.company.bni.referral.ReferralStatus;
import com.company.bni.region.RegionAdminAssignmentRepository;
import com.company.bni.region.RegionRepository;
import com.company.bni.security.CustomUserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private static final DateTimeFormatter MONTH_FMT = DateTimeFormatter.ofPattern("yyyy-MM").withZone(ZoneOffset.UTC);

    private final RegionRepository regionRepository;
    private final ChapterRepository chapterRepository;
    private final MemberRepository memberRepository;
    private final ReferralRepository referralRepository;
    private final BusinessConversionRepository conversionRepository;
    private final RegionAdminAssignmentRepository regionAdminAssignmentRepository;
    private final ChapterAdminAssignmentRepository chapterAdminAssignmentRepository;

    public DashboardService(RegionRepository regionRepository,
                            ChapterRepository chapterRepository,
                            MemberRepository memberRepository,
                            ReferralRepository referralRepository,
                            BusinessConversionRepository conversionRepository,
                            RegionAdminAssignmentRepository regionAdminAssignmentRepository,
                            ChapterAdminAssignmentRepository chapterAdminAssignmentRepository) {
        this.regionRepository = regionRepository;
        this.chapterRepository = chapterRepository;
        this.memberRepository = memberRepository;
        this.referralRepository = referralRepository;
        this.conversionRepository = conversionRepository;
        this.regionAdminAssignmentRepository = regionAdminAssignmentRepository;
        this.chapterAdminAssignmentRepository = chapterAdminAssignmentRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(LocalDate fromDate, LocalDate toDate, CustomUserDetails principal) {
        long totalRegions = 0;
        long totalChapters = 0;
        long totalActiveMembers = 0;
        List<Referral> referrals;
        List<BusinessConversion> conversions;
        List<Member> scopedMembers;
        List<Referral> scopedReferrals;
        List<BusinessConversion> scopedConversions;
        UUID currentMemberId = null;

        if (hasRole(principal, "ROLE_SUPER_ADMIN")) {
            totalRegions = regionRepository.count();
            totalChapters = chapterRepository.count();
            scopedMembers = memberRepository.findAllByStatusWithDetails(MemberStatus.ACTIVE);
            totalActiveMembers = scopedMembers.size();
            referrals = referralRepository.findAllWithDetails();
            conversions = conversionRepository.findAllWithDetails();
            scopedReferrals = referrals;
            scopedConversions = conversions;
        } else if (hasRole(principal, "ROLE_REGION_ADMIN")) {
            List<UUID> regionIds = regionAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getRegion().getId()).toList();
            totalRegions = regionIds.size();
            List<Chapter> chapters = regionIds.isEmpty() ? List.of() : chapterRepository.findByRegionIdInOrderByNameAsc(regionIds);
            totalChapters = chapters.size();
            List<UUID> chapterIds = chapters.stream().map(Chapter::getId).toList();
            scopedMembers = chapterIds.isEmpty() ? List.of() : memberRepository.findByChapterIdsAndStatusWithDetails(chapterIds, MemberStatus.ACTIVE);
            totalActiveMembers = scopedMembers.size();
            referrals = chapterIds.isEmpty() ? List.of() : referralRepository.findByChapterIdsWithDetails(chapterIds);
            conversions = chapterIds.isEmpty() ? List.of() : conversionRepository.findByChapterIdsWithDetails(chapterIds);
            scopedReferrals = referrals;
            scopedConversions = conversions;
        } else if (hasRole(principal, "ROLE_CHAPTER_ADMIN")) {
            List<UUID> chapterIds = chapterAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getChapter().getId()).toList();
            totalChapters = chapterIds.size();
            scopedMembers = chapterIds.isEmpty() ? List.of() : memberRepository.findByChapterIdsAndStatusWithDetails(chapterIds, MemberStatus.ACTIVE);
            totalActiveMembers = scopedMembers.size();
            referrals = chapterIds.isEmpty() ? List.of() : referralRepository.findByChapterIdsWithDetails(chapterIds);
            conversions = chapterIds.isEmpty() ? List.of() : conversionRepository.findByChapterIdsWithDetails(chapterIds);
            scopedReferrals = referrals;
            scopedConversions = conversions;
        } else {
            Member self = memberRepository.findByUserId(principal.getUserId()).orElse(null);
            if (self == null) {
                return emptySummary();
            }
            currentMemberId = self.getId();
            totalChapters = 1;
            List<UUID> chapterIds = List.of(self.getChapter().getId());
            scopedMembers = memberRepository.findByChapterIdsAndStatusWithDetails(chapterIds, MemberStatus.ACTIVE);
            totalActiveMembers = scopedMembers.size();
            referrals = referralRepository.findAllForMemberWithDetails(self.getId());
            conversions = conversionRepository.findAllForMemberWithDetails(self.getId());
            scopedReferrals = referralRepository.findByChapterIdsWithDetails(chapterIds);
            scopedConversions = conversionRepository.findByChapterIdsWithDetails(chapterIds);
        }

        // Date filtering
        if (fromDate != null || toDate != null) {
            referrals = filterReferralsByDate(referrals, fromDate, toDate);
            conversions = filterConversionsByDate(conversions, fromDate, toDate);
            scopedReferrals = filterReferralsByDate(scopedReferrals, fromDate, toDate);
            scopedConversions = filterConversionsByDate(scopedConversions, fromDate, toDate);
        }

        final UUID memberIdFinal = currentMemberId;
        long referralsGiven = memberIdFinal != null
                ? referrals.stream().filter(r -> r.getReferringMember().getId().equals(memberIdFinal)).count()
                : referrals.size();
        long referralsReceived = memberIdFinal != null
                ? referrals.stream().filter(r -> r.getRecipientMember().getId().equals(memberIdFinal)).count()
                : referrals.size();
        long totalReferrals = referrals.size();

        long convertedCount = referrals.stream().filter(r -> r.getStatus() == ReferralStatus.CONVERTED).count();
        long notConvertedCount = referrals.stream().filter(r -> r.getStatus() == ReferralStatus.NOT_CONVERTED).count();
        long openCount = referrals.stream().filter(r ->
                r.getStatus() != ReferralStatus.CONVERTED &&
                r.getStatus() != ReferralStatus.NOT_CONVERTED &&
                r.getStatus() != ReferralStatus.CANCELLED
        ).count();

        BigDecimal totalEstimated = referrals.stream()
                .map(Referral::getEstimatedValue)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalQuoted = referrals.stream()
                .map(Referral::getQuotedValue)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingVerifications = conversions.stream()
                .filter(c -> c.getVerificationStatus() == VerificationStatus.PENDING_VERIFICATION)
                .count();

        List<BusinessConversion> approvedConversions = conversions.stream()
                .filter(c -> c.getVerificationStatus() == VerificationStatus.APPROVED)
                .toList();

        BigDecimal verifiedClosedValue = approvedConversions.stream()
                .map(BusinessConversion::getClosedBusinessValue)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalCollected = approvedConversions.stream()
                .map(BusinessConversion::getCollectedAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        double conversionRate = totalReferrals > 0
                ? Math.round((convertedCount * 10000.0) / totalReferrals) / 100.0
                : 0.0;

        Map<ReferralStatus, Long> byStatus = referrals.stream()
                .collect(Collectors.groupingBy(Referral::getStatus, Collectors.counting()));
        List<DashboardSummaryResponse.StatusCount> statusBreakdown = Arrays.stream(ReferralStatus.values())
                .filter(st -> byStatus.containsKey(st))
                .map(st -> new DashboardSummaryResponse.StatusCount(st.name(), byStatus.get(st)))
                .toList();

        // Monthly trend
        Map<String, Long> refByMonth = referrals.stream()
                .collect(Collectors.groupingBy(r -> MONTH_FMT.format(r.getCreatedAt()), Collectors.counting()));
        Map<String, BigDecimal> valByMonth = approvedConversions.stream()
                .collect(Collectors.groupingBy(
                        c -> c.getConversionDate().format(DateTimeFormatter.ofPattern("yyyy-MM")),
                        Collectors.reducing(BigDecimal.ZERO, BusinessConversion::getClosedBusinessValue, BigDecimal::add)
                ));

        TreeSet<String> allMonths = new TreeSet<>();
        allMonths.addAll(refByMonth.keySet());
        allMonths.addAll(valByMonth.keySet());

        List<DashboardSummaryResponse.MonthlyPoint> monthlyTrend = allMonths.stream()
                .map(m -> new DashboardSummaryResponse.MonthlyPoint(
                        m,
                        refByMonth.getOrDefault(m, 0L),
                        valByMonth.getOrDefault(m, BigDecimal.ZERO)
                ))
                .toList();

        List<DashboardSummaryResponse.MemberVolume> memberVolumes = buildMemberVolumes(
                scopedMembers, scopedReferrals, scopedConversions
        );

        return new DashboardSummaryResponse(
                totalRegions,
                totalChapters,
                totalActiveMembers,
                referralsGiven,
                referralsReceived,
                totalReferrals,
                openReferralsCount(openCount),
                convertedCount,
                notConvertedCount,
                pendingVerifications,
                approvedConversions.size(),
                totalEstimated,
                totalQuoted,
                verifiedClosedValue,
                totalCollected,
                conversionRate,
                statusBreakdown,
                monthlyTrend,
                memberVolumes
        );
    }

    private List<Referral> filterReferralsByDate(List<Referral> list, LocalDate fromDate, LocalDate toDate) {
        return list.stream().filter(r -> {
            LocalDate d = r.getCreatedAt().atZone(ZoneOffset.UTC).toLocalDate();
            return (fromDate == null || !d.isBefore(fromDate)) && (toDate == null || !d.isAfter(toDate));
        }).toList();
    }

    private List<BusinessConversion> filterConversionsByDate(List<BusinessConversion> list, LocalDate fromDate, LocalDate toDate) {
        return list.stream().filter(c -> {
            LocalDate d = c.getConversionDate();
            return (fromDate == null || !d.isBefore(fromDate)) && (toDate == null || !d.isAfter(toDate));
        }).toList();
    }

    private List<DashboardSummaryResponse.MemberVolume> buildMemberVolumes(
            List<Member> members,
            List<Referral> referrals,
            List<BusinessConversion> conversions
    ) {
        Map<UUID, Long> receivedCounts = new HashMap<>();
        Map<UUID, Long> givenCounts = new HashMap<>();
        for (Referral r : referrals) {
            if (r.getRecipientMember() != null) {
                receivedCounts.merge(r.getRecipientMember().getId(), 1L, Long::sum);
            }
            if (r.getReferringMember() != null) {
                givenCounts.merge(r.getReferringMember().getId(), 1L, Long::sum);
            }
        }

        Map<UUID, Long> dealCounts = new HashMap<>();
        Map<UUID, BigDecimal> closedValues = new HashMap<>();
        Map<UUID, BigDecimal> collectedValues = new HashMap<>();
        for (BusinessConversion c : conversions) {
            if (c.getVerificationStatus() != VerificationStatus.APPROVED || c.getReferral() == null) {
                continue;
            }
            Member recipient = c.getReferral().getRecipientMember();
            if (recipient == null) {
                continue;
            }
            UUID mId = recipient.getId();
            dealCounts.merge(mId, 1L, Long::sum);
            if (c.getClosedBusinessValue() != null) {
                closedValues.merge(mId, c.getClosedBusinessValue(), BigDecimal::add);
            }
            if (c.getCollectedAmount() != null) {
                collectedValues.merge(mId, c.getCollectedAmount(), BigDecimal::add);
            }
        }

        return members.stream()
                .map(m -> new DashboardSummaryResponse.MemberVolume(
                        m.getId(),
                        m.getUser().getFullName(),
                        m.getBusinessName(),
                        m.getCategory().getName(),
                        m.getChapter().getName(),
                        m.getProfilePhotoUrl(),
                        receivedCounts.getOrDefault(m.getId(), 0L),
                        givenCounts.getOrDefault(m.getId(), 0L),
                        dealCounts.getOrDefault(m.getId(), 0L),
                        closedValues.getOrDefault(m.getId(), BigDecimal.ZERO),
                        collectedValues.getOrDefault(m.getId(), BigDecimal.ZERO)
                ))
                .sorted(Comparator
                        .comparing(DashboardSummaryResponse.MemberVolume::closedBusinessValue).reversed()
                        .thenComparing(DashboardSummaryResponse.MemberVolume::approvedDeals, Comparator.reverseOrder())
                        .thenComparing(DashboardSummaryResponse.MemberVolume::referralsReceived, Comparator.reverseOrder())
                        .thenComparing(DashboardSummaryResponse.MemberVolume::fullName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    private long openReferralsCount(long openCount) {
        return openCount;
    }

    private DashboardSummaryResponse emptySummary() {
        return new DashboardSummaryResponse(
                0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO,
                0.0, List.of(), List.of(), List.of()
        );
    }

    private boolean hasRole(CustomUserDetails principal, String role) {
        return principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role));
    }
}
