package com.company.bni.conversion;

import com.company.bni.common.dto.ApiResponse;
import com.company.bni.conversion.dto.ConversionResponse;
import com.company.bni.conversion.dto.RejectConversionRequest;
import com.company.bni.conversion.dto.SubmitConversionRequest;
import com.company.bni.security.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class ConversionController {

    private final ConversionService conversionService;

    public ConversionController(ConversionService conversionService) {
        this.conversionService = conversionService;
    }

    @PostMapping("/referrals/{referralId}/conversions")
    public ResponseEntity<ApiResponse<ConversionResponse>> submit(
            @PathVariable UUID referralId,
            @Valid @RequestBody SubmitConversionRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Conversion submitted for verification",
                        conversionService.submitConversion(referralId, request, principal)));
    }

    @GetMapping("/conversions")
    public ResponseEntity<ApiResponse<List<ConversionResponse>>> list(
            @RequestParam(required = false) VerificationStatus status,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(conversionService.listConversions(status, principal)));
    }

    @PatchMapping("/conversions/{conversionId}/verify")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHAPTER_ADMIN')")
    public ResponseEntity<ApiResponse<ConversionResponse>> verify(
            @PathVariable UUID conversionId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Conversion verified and approved",
                conversionService.verifyConversion(conversionId, principal)));
    }

    @PatchMapping("/conversions/{conversionId}/reject")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHAPTER_ADMIN')")
    public ResponseEntity<ApiResponse<ConversionResponse>> reject(
            @PathVariable UUID conversionId,
            @Valid @RequestBody RejectConversionRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Conversion rejected",
                conversionService.rejectConversion(conversionId, request.reason(), principal)));
    }
}
