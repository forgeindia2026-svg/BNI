package com.company.bni.referral;

import com.company.bni.common.dto.ApiResponse;
import com.company.bni.referral.dto.PublicEnquiryRequest;
import com.company.bni.referral.dto.PublicReferralProfileResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public/referrals")
public class PublicReferralController {

    private final ReferralService referralService;

    public PublicReferralController(ReferralService referralService) {
        this.referralService = referralService;
    }

    @GetMapping("/{token}")
    public ResponseEntity<ApiResponse<PublicReferralProfileResponse>> getPublicProfile(@PathVariable String token) {
        return ResponseEntity.ok(ApiResponse.ok(referralService.getPublicProfile(token)));
    }

    @PostMapping("/{token}/enquiries")
    public ResponseEntity<ApiResponse<PublicReferralProfileResponse>> submitEnquiry(
            @PathVariable String token,
            @Valid @RequestBody PublicEnquiryRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Enquiry submitted successfully",
                referralService.submitPublicEnquiry(token, request)));
    }
}
