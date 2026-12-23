package com.company.bni.report;

import com.company.bni.conversion.ConversionService;
import com.company.bni.conversion.dto.ConversionResponse;
import com.company.bni.referral.ReferralService;
import com.company.bni.referral.dto.ReferralResponse;
import com.company.bni.security.CustomUserDetails;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final ReferralService referralService;
    private final ConversionService conversionService;

    public ReportController(ReferralService referralService, ConversionService conversionService) {
        this.referralService = referralService;
        this.conversionService = conversionService;
    }

    @GetMapping("/referrals/export")
    public ResponseEntity<byte[]> exportReferralsCsv(@AuthenticationPrincipal CustomUserDetails principal) {
        List<ReferralResponse> referrals = referralService.listReferrals("ALL", null, principal);
        StringBuilder sb = new StringBuilder();
        sb.append("Referral Number,Chapter,Referring Member,Recipient Member,Recipient Business,Category,Requirement,Estimated Value,Quoted Value,Status,Created At\n");
        for (ReferralResponse r : referrals) {
            sb.append(csv(r.referralNumber())).append(',')
              .append(csv(r.chapterName())).append(',')
              .append(csv(r.referringMemberName())).append(',')
              .append(csv(r.recipientMemberName())).append(',')
              .append(csv(r.recipientBusinessName())).append(',')
              .append(csv(r.recipientCategoryName())).append(',')
              .append(csv(r.requirement())).append(',')
              .append(r.estimatedValue() != null ? r.estimatedValue() : "").append(',')
              .append(r.quotedValue() != null ? r.quotedValue() : "").append(',')
              .append(csv(r.status().name())).append(',')
              .append(csv(r.createdAt().toString())).append('\n');
        }
        return csvResponse("referrals-report.csv", sb.toString());
    }

    @GetMapping("/conversions/export")
    public ResponseEntity<byte[]> exportConversionsCsv(@AuthenticationPrincipal CustomUserDetails principal) {
        List<ConversionResponse> conversions = conversionService.listConversions(null, principal);
        StringBuilder sb = new StringBuilder();
        sb.append("Referral Number,Chapter,Referring Member,Recipient Business,Closed Business Value,Collected Amount,Conversion Date,Verification Status,Verified At\n");
        for (ConversionResponse c : conversions) {
            sb.append(csv(c.referralNumber())).append(',')
              .append(csv(c.chapterName())).append(',')
              .append(csv(c.referringMemberName())).append(',')
              .append(csv(c.recipientBusinessName())).append(',')
              .append(c.closedBusinessValue()).append(',')
              .append(c.collectedAmount() != null ? c.collectedAmount() : "").append(',')
              .append(csv(c.conversionDate().toString())).append(',')
              .append(csv(c.verificationStatus().name())).append(',')
              .append(c.verifiedAt() != null ? csv(c.verifiedAt().toString()) : "").append('\n');
        }
        return csvResponse("conversions-report.csv", sb.toString());
    }

    private ResponseEntity<byte[]> csvResponse(String filename, String content) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(content.getBytes(StandardCharsets.UTF_8));
    }

    private String csv(String val) {
        if (val == null) return "";
        String escaped = val.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
