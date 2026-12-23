package com.company.bni.conversion;

import com.company.bni.chapter.Chapter;
import com.company.bni.chapter.ChapterAdminAssignmentRepository;
import com.company.bni.chapter.ChapterRepository;
import com.company.bni.common.exception.BusinessException;
import com.company.bni.common.exception.ResourceNotFoundException;
import com.company.bni.conversion.dto.ConversionResponse;
import com.company.bni.conversion.dto.SubmitConversionRequest;
import com.company.bni.member.Member;
import com.company.bni.member.MemberRepository;
import com.company.bni.notification.NotificationService;
import com.company.bni.referral.*;
import com.company.bni.region.RegionAdminAssignmentRepository;
import com.company.bni.security.CustomUserDetails;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class ConversionService {

    private final BusinessConversionRepository conversionRepository;
    private final ReferralRepository referralRepository;
    private final ReferralStatusHistoryRepository historyRepository;
    private final MemberRepository memberRepository;
    private final ChapterRepository chapterRepository;
    private final ChapterAdminAssignmentRepository chapterAdminAssignmentRepository;
    private final RegionAdminAssignmentRepository regionAdminAssignmentRepository;
    private final NotificationService notificationService;

    public ConversionService(BusinessConversionRepository conversionRepository,
                             ReferralRepository referralRepository,
                             ReferralStatusHistoryRepository historyRepository,
                             MemberRepository memberRepository,
                             ChapterRepository chapterRepository,
                             ChapterAdminAssignmentRepository chapterAdminAssignmentRepository,
                             RegionAdminAssignmentRepository regionAdminAssignmentRepository,
                             NotificationService notificationService) {
        this.conversionRepository = conversionRepository;
        this.referralRepository = referralRepository;
        this.historyRepository = historyRepository;
        this.memberRepository = memberRepository;
        this.chapterRepository = chapterRepository;
        this.chapterAdminAssignmentRepository = chapterAdminAssignmentRepository;
        this.regionAdminAssignmentRepository = regionAdminAssignmentRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public ConversionResponse submitConversion(UUID referralId, SubmitConversionRequest request, CustomUserDetails principal) {
        Referral referral = referralRepository.findByIdWithDetails(referralId)
                .orElseThrow(() -> new ResourceNotFoundException("Referral not found"));

        if (!referral.getRecipientMember().getUser().getId().equals(principal.getUserId())) {
            throw new AccessDeniedException("Only the recipient member can submit a conversion for this referral");
        }

        if (referral.getStatus() == ReferralStatus.CANCELLED || referral.getStatus() == ReferralStatus.NOT_CONVERTED) {
            throw new BusinessException("Cannot submit conversion for a cancelled or not-converted referral");
        }

        BusinessConversion conversion = conversionRepository.findByReferralId(referralId).orElse(null);
        if (conversion != null) {
            if (conversion.getVerificationStatus() == VerificationStatus.APPROVED) {
                throw new BusinessException("This referral already has an approved conversion", HttpStatus.CONFLICT);
            }
            if (conversion.getVerificationStatus() == VerificationStatus.PENDING_VERIFICATION) {
                throw new BusinessException("A conversion is already pending verification for this referral", HttpStatus.CONFLICT);
            }
            // Resubmit after rejection
            conversion.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
            conversion.setRejectionReason(null);
            conversion.setVerifiedBy(null);
            conversion.setVerifiedAt(null);
        } else {
            conversion = new BusinessConversion();
            conversion.setReferral(referral);
        }

        conversion.setSubmittedBy(principal.getUserId());
        conversion.setClosedBusinessValue(request.closedBusinessValue());
        conversion.setCollectedAmount(request.collectedAmount());
        conversion.setConversionDate(request.conversionDate());
        conversion.setCustomerReference(request.customerReference());
        conversion.setNotes(request.notes());

        conversion = conversionRepository.save(conversion);

        if (referral.getStatus() != ReferralStatus.CONVERTED) {
            ReferralStatus old = referral.getStatus();
            referral.setStatus(ReferralStatus.CONVERTED);
            referralRepository.save(referral);
            historyRepository.save(new ReferralStatusHistory(
                    referral.getId(), old, ReferralStatus.CONVERTED,
                    "Conversion submitted for admin verification", principal.getUserId()
            ));
        }

        notificationService.notifyUser(
                referral.getReferringMember().getUser().getId(),
                "CONVERSION_SUBMITTED",
                "Conversion Submitted: " + referral.getReferralNumber(),
                referral.getRecipientMember().getBusinessName() + " submitted a conversion of ₹" + request.closedBusinessValue(),
                conversion.getId()
        );

        return ConversionResponse.from(conversion);
    }

    @Transactional(readOnly = true)
    public List<ConversionResponse> listConversions(VerificationStatus status, CustomUserDetails principal) {
        if (hasRole(principal, "ROLE_SUPER_ADMIN")) {
            return conversionRepository.findAllByStatus(status).stream()
                    .map(ConversionResponse::from).toList();
        }
        if (hasRole(principal, "ROLE_REGION_ADMIN")) {
            List<UUID> regionIds = regionAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getRegion().getId()).toList();
            if (regionIds.isEmpty()) return List.of();
            List<UUID> chapterIds = chapterRepository.findByRegionIdInOrderByNameAsc(regionIds)
                    .stream().map(Chapter::getId).toList();
            if (chapterIds.isEmpty()) return List.of();
            return conversionRepository.findByChapterIdsAndStatus(chapterIds, status).stream()
                    .map(ConversionResponse::from).toList();
        }
        if (hasRole(principal, "ROLE_CHAPTER_ADMIN")) {
            List<UUID> chapterIds = chapterAdminAssignmentRepository.findByUserId(principal.getUserId())
                    .stream().map(a -> a.getChapter().getId()).toList();
            if (chapterIds.isEmpty()) return List.of();
            return conversionRepository.findByChapterIdsAndStatus(chapterIds, status).stream()
                    .map(ConversionResponse::from).toList();
        }
        Member member = memberRepository.findByUserId(principal.getUserId())
                .orElseThrow(() -> new AccessDeniedException("Member profile not found"));
        return conversionRepository.findForMember(member.getId(), status).stream()
                .map(ConversionResponse::from).toList();
    }

    @Transactional
    public ConversionResponse verifyConversion(UUID conversionId, CustomUserDetails verifier) {
        BusinessConversion conversion = conversionRepository.findByIdWithDetails(conversionId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversion not found"));

        verifyAdminScope(conversion, verifier);

        if (conversion.getSubmittedBy().equals(verifier.getUserId())) {
            throw new AccessDeniedException("You cannot verify your own conversion submission");
        }
        if (conversion.getVerificationStatus() == VerificationStatus.APPROVED) {
            throw new BusinessException("Conversion is already approved", HttpStatus.CONFLICT);
        }

        conversion.setVerificationStatus(VerificationStatus.APPROVED);
        conversion.setVerifiedBy(verifier.getUserId());
        conversion.setVerifiedAt(Instant.now());
        conversion.setRejectionReason(null);
        BusinessConversion saved = conversionRepository.save(conversion);
        notificationService.notifyUser(
                saved.getSubmittedBy(),
                "CONVERSION_VERIFIED",
                "Conversion Approved: " + saved.getReferral().getReferralNumber(),
                "Your conversion of ₹" + saved.getClosedBusinessValue() + " has been verified and approved.",
                saved.getId()
        );
        return ConversionResponse.from(saved);
    }

    @Transactional
    public ConversionResponse rejectConversion(UUID conversionId, String reason, CustomUserDetails verifier) {
        BusinessConversion conversion = conversionRepository.findByIdWithDetails(conversionId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversion not found"));

        verifyAdminScope(conversion, verifier);

        if (conversion.getSubmittedBy().equals(verifier.getUserId())) {
            throw new AccessDeniedException("You cannot reject your own conversion submission");
        }

        conversion.setVerificationStatus(VerificationStatus.REJECTED);
        conversion.setVerifiedBy(verifier.getUserId());
        conversion.setVerifiedAt(Instant.now());
        conversion.setRejectionReason(reason.trim());
        BusinessConversion saved = conversionRepository.save(conversion);
        notificationService.notifyUser(
                saved.getSubmittedBy(),
                "CONVERSION_REJECTED",
                "Conversion Rejected: " + saved.getReferral().getReferralNumber(),
                "Reason: " + saved.getRejectionReason(),
                saved.getId()
        );
        return ConversionResponse.from(saved);
    }

    private void verifyAdminScope(BusinessConversion conversion, CustomUserDetails verifier) {
        if (hasRole(verifier, "ROLE_SUPER_ADMIN")) return;
        if (hasRole(verifier, "ROLE_CHAPTER_ADMIN") &&
                chapterAdminAssignmentRepository.existsByChapterIdAndUserId(
                        conversion.getReferral().getChapter().getId(), verifier.getUserId())) {
            return;
        }
        throw new AccessDeniedException("Not authorised to verify conversions in this chapter");
    }

    private boolean hasRole(CustomUserDetails principal, String role) {
        return principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role));
    }
}
