package com.company.bni.referral;

import com.company.bni.chapter.Chapter;
import com.company.bni.chapter.ChapterAdminAssignmentRepository;
import com.company.bni.chapter.ChapterRepository;
import com.company.bni.chapter.ChapterStatus;
import com.company.bni.common.exception.BusinessException;
import com.company.bni.common.exception.ResourceNotFoundException;
import com.company.bni.member.Member;
import com.company.bni.member.MemberRepository;
import com.company.bni.member.MemberStatus;
import com.company.bni.notification.NotificationService;
import com.company.bni.referral.dto.*;
import com.company.bni.region.RegionAdminAssignmentRepository;
import com.company.bni.security.CustomUserDetails;
import com.company.bni.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.Year;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
public class ReferralService {

    private final ReferralRepository referralRepository;
    private final ReferralStatusHistoryRepository historyRepository;
    private final ReferralFollowupRepository followupRepository;
    private final MemberRepository memberRepository;
    private final ChapterRepository chapterRepository;
    private final ChapterAdminAssignmentRepository chapterAdminAssignmentRepository;
    private final RegionAdminAssignmentRepository regionAdminAssignmentRepository;
    private final JwtService jwtService;
    private final NotificationService notificationService;
    private final SecureRandom secureRandom = new SecureRandom();

    public ReferralService(ReferralRepository referralRepository,
                           ReferralStatusHistoryRepository historyRepository,
                           ReferralFollowupRepository followupRepository,
                           MemberRepository memberRepository,
                           ChapterRepository chapterRepository,
                           ChapterAdminAssignmentRepository chapterAdminAssignmentRepository,
                           RegionAdminAssignmentRepository regionAdminAssignmentRepository,
                           JwtService jwtService,
                           NotificationService notificationService) {
        this.referralRepository = referralRepository;
        this.historyRepository = historyRepository;
        this.followupRepository = followupRepository;
        this.memberRepository = memberRepository;
        this.chapterRepository = chapterRepository;
        this.chapterAdminAssignmentRepository = chapterAdminAssignmentRepository;
        this.regionAdminAssignmentRepository = regionAdminAssignmentRepository;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
    }

    @Transactional
    public ReferralResponse createReferral(CreateReferralRequest request, CustomUserDetails principal) {
        Member referringMember = memberRepository.findByUserId(principal.getUserId())
                .orElseThrow(() -> new BusinessException("Only onboarded business members can create referrals"));

        if (referringMember.getStatus() != MemberStatus.ACTIVE) {
            throw new BusinessException("Your membership must be active to create referrals");
        }

        Member recipientMember = memberRepository.findById(request.recipientMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Recipient member not found"));

        if (recipientMember.getStatus() != MemberStatus.ACTIVE) {
            throw new BusinessException("Recipient member is not active");
        }

        if (referringMember.getId().equals(recipientMember.getId())) {
            throw new BusinessException("You cannot create a referral for yourself");
        }

        Chapter chapter = recipientMember.getChapter();
        if (chapter.getStatus() != ChapterStatus.ACTIVE) {
            throw new BusinessException("Recipient's chapter is not active");
        }

        String rawToken = generatePublicToken();
        Referral referral = new Referral();
        referral.setReferralNumber(generateReferralNumber());
        referral.setChapter(chapter);
        referral.setReferringMember(referringMember);
        referral.setRecipientMember(recipientMember);
        referral.setCustomerName(request.customerName());
        referral.setCustomerPhone(request.customerPhone());
        referral.setCustomerEmail(request.customerEmail());
        referral.setRequirement(request.requirement().trim());
        referral.setDescription(request.description());
        referral.setEstimatedValue(request.estimatedValue());
        referral.setPreferredContactTime(request.preferredContactTime());
        referral.setNotes(request.notes());
        referral.setStatus(ReferralStatus.NEW);
        referral.setPublicTokenHash(jwtService.hashToken(rawToken));

        referral = referralRepository.save(referral);

        historyRepository.save(new ReferralStatusHistory(
                referral.getId(), null, ReferralStatus.NEW,
                "Referral created by " + referringMember.getUser().getFullName(),
                principal.getUserId()
        ));

        notificationService.notifyUser(
                recipientMember.getUser().getId(),
                "REFERRAL_RECEIVED",
                "New Referral Received: " + referral.getReferralNumber(),
                referringMember.getUser().getFullName() + " referred a business opportunity: " + referral.getRequirement(),
                referral.getId()
        );

        return ReferralResponse.from(referral, rawToken);
    }

    @Transactional(readOnly = true)
    public List<ReferralResponse> listReferrals(String direction, ReferralStatus status, CustomUserDetails principal) {
        String dir = (direction != null && !direction.isBlank()) ? direction.toUpperCase() : "ALL";

        if (hasRole(principal, "ROLE_SUPER_ADMIN")) {
            List<Referral> list = (status == null)
                    ? referralRepository.findAllWithDetails()
                    : referralRepository.findAllByStatus(status);
            return list.stream()
                    .map(r -> ReferralResponse.from(r, null))
                    .toList();
        }

        if (hasRole(principal, "ROLE_REGION_ADMIN")) {
            List<UUID> regionIds = regionAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getRegion().getId()).toList();
            if (regionIds.isEmpty()) return List.of();
            List<UUID> chapterIds = chapterRepository.findByRegionIdInOrderByNameAsc(regionIds)
                    .stream().map(Chapter::getId).toList();
            if (chapterIds.isEmpty()) return List.of();
            List<Referral> list = (status == null)
                    ? referralRepository.findByChapterIdsWithDetails(chapterIds)
                    : referralRepository.findByChapterIdsAndStatus(chapterIds, status);
            return list.stream()
                    .map(r -> ReferralResponse.from(r, null))
                    .toList();
        }

        if (hasRole(principal, "ROLE_CHAPTER_ADMIN")) {
            List<UUID> chapterIds = chapterAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getChapter().getId()).toList();
            if (chapterIds.isEmpty()) return List.of();
            List<Referral> list = (status == null)
                    ? referralRepository.findByChapterIdsWithDetails(chapterIds)
                    : referralRepository.findByChapterIdsAndStatus(chapterIds, status);
            return list.stream()
                    .map(r -> ReferralResponse.from(r, null))
                    .toList();
        }

        Member member = memberRepository.findByUserId(principal.getUserId())
                .orElseThrow(() -> new AccessDeniedException("Member profile not found"));
        List<Referral> list = (status == null)
                ? referralRepository.findForMemberByDirection(member.getId(), dir)
                : referralRepository.findForMember(member.getId(), dir, status);
        return list.stream()
                .map(r -> ReferralResponse.fromForViewer(
                        r,
                        null,
                        r.getRecipientMember().getId().equals(member.getId())
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public ReferralDetailResponse getDetail(UUID referralId, CustomUserDetails principal) {
        Referral referral = findByIdWithDetailsOrThrow(referralId);
        verifyReadAccess(referral, principal);

        boolean canSeeContact = hasRole(principal, "ROLE_SUPER_ADMIN")
                || hasRole(principal, "ROLE_REGION_ADMIN")
                || hasRole(principal, "ROLE_CHAPTER_ADMIN")
                || referral.getRecipientMember().getUser().getId().equals(principal.getUserId());

        List<ReferralDetailResponse.StatusHistoryItem> history = historyRepository
                .findByReferralIdOrderByCreatedAtDesc(referralId)
                .stream().map(ReferralDetailResponse.StatusHistoryItem::from).toList();
        List<ReferralDetailResponse.FollowupItem> followups = followupRepository
                .findByReferralIdOrderByDueAtAsc(referralId)
                .stream().map(ReferralDetailResponse.FollowupItem::from).toList();

        return new ReferralDetailResponse(ReferralResponse.fromForViewer(referral, null, canSeeContact), canSeeContact, history, followups);
    }

    @Transactional
    public ReferralResponse updateStatus(UUID referralId, UpdateReferralStatusRequest request, CustomUserDetails principal) {
        Referral referral = findByIdWithDetailsOrThrow(referralId);
        verifyManageAccess(referral, principal);

        ReferralStatus oldStatus = referral.getStatus();
        if (oldStatus == request.status() && request.quotedValue() == null) {
            throw new BusinessException("Referral is already in status " + oldStatus);
        }

        referral.setStatus(request.status());
        if (request.quotedValue() != null) {
            referral.setQuotedValue(request.quotedValue());
        }
        referral = referralRepository.save(referral);

        historyRepository.save(new ReferralStatusHistory(
                referral.getId(), oldStatus, request.status(),
                request.comment(), principal.getUserId()
        ));

        return ReferralResponse.from(referral, null);
    }

    @Transactional
    public ReferralDetailResponse.FollowupItem addFollowup(UUID referralId, FollowupRequest request, CustomUserDetails principal) {
        Referral referral = findByIdWithDetailsOrThrow(referralId);
        verifyManageAccess(referral, principal);

        ReferralFollowup followup = new ReferralFollowup();
        followup.setReferralId(referralId);
        followup.setDueAt(request.dueAt());
        followup.setNote(request.note().trim());
        followup.setCreatedBy(principal.getUserId());
        return ReferralDetailResponse.FollowupItem.from(followupRepository.save(followup));
    }

    @Transactional
    public ReferralDetailResponse.FollowupItem completeFollowup(UUID referralId, UUID followupId, CustomUserDetails principal) {
        Referral referral = findByIdWithDetailsOrThrow(referralId);
        verifyManageAccess(referral, principal);

        ReferralFollowup followup = followupRepository.findById(followupId)
                .orElseThrow(() -> new ResourceNotFoundException("Follow-up not found"));
        if (!followup.getReferralId().equals(referralId)) {
            throw new BusinessException("Follow-up does not belong to this referral");
        }
        followup.setCompletedAt(Instant.now());
        return ReferralDetailResponse.FollowupItem.from(followupRepository.save(followup));
    }

    @Transactional(readOnly = true)
    public PublicReferralProfileResponse getPublicProfile(String rawToken) {
        Referral referral = findByRawTokenOrThrow(rawToken);
        Member recipient = referral.getRecipientMember();
        return new PublicReferralProfileResponse(
                referral.getReferralNumber(),
                recipient.getUser().getFullName(),
                recipient.getBusinessName(),
                recipient.getCategory().getName(),
                referral.getChapter().getName(),
                recipient.getBusinessDescription(),
                recipient.getServiceArea(),
                recipient.getWebsite(),
                referral.getRequirement(),
                referral.getCustomerSubmittedAt() != null
        );
    }

    @Transactional
    public PublicReferralProfileResponse submitPublicEnquiry(String rawToken, PublicEnquiryRequest request) {
        Referral referral = findByRawTokenOrThrow(rawToken);
        if (referral.getCustomerSubmittedAt() != null) {
            throw new BusinessException("An enquiry has already been submitted for this referral link", HttpStatus.CONFLICT);
        }

        referral.setCustomerName(request.customerName().trim());
        referral.setCustomerPhone(request.customerPhone().trim());
        referral.setCustomerEmail(request.customerEmail() != null ? request.customerEmail().trim() : null);
        if (request.enquiryDetails() != null && !request.enquiryDetails().isBlank()) {
            referral.setDescription(request.enquiryDetails().trim());
        }
        if (request.preferredContactTime() != null) {
            referral.setPreferredContactTime(request.preferredContactTime().trim());
        }
        referral.setCustomerConsentGiven(true);
        referral.setCustomerSubmittedAt(Instant.now());

        ReferralStatus oldStatus = referral.getStatus();
        if (oldStatus == ReferralStatus.NEW) {
            referral.setStatus(ReferralStatus.RECEIVED);
            historyRepository.save(new ReferralStatusHistory(
                    referral.getId(), oldStatus, ReferralStatus.RECEIVED,
                    "Customer submitted enquiry via referral link", null
            ));
        }
        referralRepository.save(referral);

        // Full lead details notification ONLY to the recipient member (e.g. IT member)
        UUID recipientUserId = referral.getRecipientMember().getUser().getId();
        notificationService.notifyUser(
                recipientUserId,
                "ENQUIRY_SUBMITTED",
                "New Customer Lead: " + referral.getReferralNumber(),
                request.customerName().trim() + " (" + request.customerPhone().trim() + ") applied for "
                        + referral.getRequirement() + ". Call and update lead status.",
                referral.getId()
        );

        // Privacy-safe chapter-wide notification to all other active members in the chapter
        String referringName = referral.getReferringMember().getUser().getFullName();
        String recipientName = referral.getRecipientMember().getUser().getFullName();
        String categoryName = referral.getRecipientMember().getCategory().getName();
        List<Member> chapterMembers = memberRepository.searchMembers(
                List.of(referral.getChapter().getId()), null, MemberStatus.ACTIVE, null
        );
        for (Member chapterMember : chapterMembers) {
            UUID memberUserId = chapterMember.getUser().getId();
            if (!memberUserId.equals(recipientUserId)) {
                notificationService.notifyUser(
                        memberUserId,
                        "CHAPTER_LEAD_PASSED",
                        "1 New Lead Passed in " + referral.getChapter().getName(),
                        referringName + " passed 1 lead to " + recipientName + " (" + categoryName + ") for " + referral.getRequirement(),
                        referral.getId()
                );
            }
        }
        return getPublicProfile(rawToken);
    }

    public Referral findByIdWithDetailsOrThrow(UUID referralId) {
        return referralRepository.findByIdWithDetails(referralId)
                .orElseThrow(() -> new ResourceNotFoundException("Referral not found"));
    }

    private Referral findByRawTokenOrThrow(String rawToken) {
        String hash = jwtService.hashToken(rawToken);
        return referralRepository.findByPublicTokenHash(hash)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or expired referral link"));
    }

    private void verifyReadAccess(Referral referral, CustomUserDetails principal) {
        if (hasRole(principal, "ROLE_SUPER_ADMIN")) return;
        if (hasRole(principal, "ROLE_REGION_ADMIN") &&
                regionAdminAssignmentRepository.existsByRegionIdAndUserId(
                        referral.getChapter().getRegion().getId(), principal.getUserId())) {
            return;
        }
        if (hasRole(principal, "ROLE_CHAPTER_ADMIN") &&
                chapterAdminAssignmentRepository.existsByChapterIdAndUserId(
                        referral.getChapter().getId(), principal.getUserId())) {
            return;
        }
        UUID userId = principal.getUserId();
        if (referral.getReferringMember().getUser().getId().equals(userId) ||
                referral.getRecipientMember().getUser().getId().equals(userId)) {
            return;
        }
        throw new AccessDeniedException("Not authorised to view this referral");
    }

    private void verifyManageAccess(Referral referral, CustomUserDetails principal) {
        if (hasRole(principal, "ROLE_SUPER_ADMIN")) return;
        if (hasRole(principal, "ROLE_CHAPTER_ADMIN") &&
                chapterAdminAssignmentRepository.existsByChapterIdAndUserId(
                        referral.getChapter().getId(), principal.getUserId())) {
            return;
        }
        if (referral.getRecipientMember().getUser().getId().equals(principal.getUserId())) {
            return;
        }
        throw new AccessDeniedException("Only the recipient member or authorised admin can update this referral");
    }

    private String generatePublicToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String generateReferralNumber() {
        int year = Year.now().getValue();
        for (int i = 0; i < 10; i++) {
            int seq = 10000 + secureRandom.nextInt(90000);
            String candidate = "REF-" + year + "-" + seq;
            if (!referralRepository.existsByReferralNumber(candidate)) {
                return candidate;
            }
        }
        return "REF-" + year + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private boolean hasRole(CustomUserDetails principal, String role) {
        return principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role));
    }
}
