package com.company.bni.referral;

import com.company.bni.common.dto.ApiResponse;
import com.company.bni.referral.dto.*;
import com.company.bni.security.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/referrals")
public class ReferralController {

    private final ReferralService referralService;

    public ReferralController(ReferralService referralService) {
        this.referralService = referralService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReferralResponse>> create(
            @Valid @RequestBody CreateReferralRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Referral created", referralService.createReferral(request, principal)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ReferralResponse>>> list(
            @RequestParam(required = false, defaultValue = "ALL") String direction,
            @RequestParam(required = false) ReferralStatus status,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(referralService.listReferrals(direction, status, principal)));
    }

    @GetMapping("/{referralId}")
    public ResponseEntity<ApiResponse<ReferralDetailResponse>> getDetail(
            @PathVariable UUID referralId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(referralService.getDetail(referralId, principal)));
    }

    @PatchMapping("/{referralId}/status")
    public ResponseEntity<ApiResponse<ReferralResponse>> updateStatus(
            @PathVariable UUID referralId,
            @Valid @RequestBody UpdateReferralStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Referral status updated",
                referralService.updateStatus(referralId, request, principal)));
    }

    @PostMapping("/{referralId}/followups")
    public ResponseEntity<ApiResponse<ReferralDetailResponse.FollowupItem>> addFollowup(
            @PathVariable UUID referralId,
            @Valid @RequestBody FollowupRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Follow-up added", referralService.addFollowup(referralId, request, principal)));
    }

    @PatchMapping("/{referralId}/followups/{followupId}/complete")
    public ResponseEntity<ApiResponse<ReferralDetailResponse.FollowupItem>> completeFollowup(
            @PathVariable UUID referralId,
            @PathVariable UUID followupId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Follow-up completed",
                referralService.completeFollowup(referralId, followupId, principal)));
    }
}
