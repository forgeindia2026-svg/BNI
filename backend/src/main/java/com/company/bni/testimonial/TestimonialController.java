package com.company.bni.testimonial;

import com.company.bni.common.dto.ApiResponse;
import com.company.bni.common.exception.BusinessException;
import com.company.bni.common.exception.ResourceNotFoundException;
import com.company.bni.member.Member;
import com.company.bni.member.MemberRepository;
import com.company.bni.security.CustomUserDetails;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class TestimonialController {

    private final TestimonialRepository testimonialRepository;
    private final MemberRepository memberRepository;

    public TestimonialController(TestimonialRepository testimonialRepository, MemberRepository memberRepository) {
        this.testimonialRepository = testimonialRepository;
        this.memberRepository = memberRepository;
    }

    @PostMapping("/testimonials")
    @Transactional
    public ResponseEntity<ApiResponse<TestimonialResponse>> submit(
            @Valid @RequestBody SubmitTestimonialRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        Member submitter = memberRepository.findByUserId(principal.getUserId())
                .orElseThrow(() -> new BusinessException("Only onboarded business members can submit testimonials"));
        Member forMember = memberRepository.findById(request.forMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Target member not found"));
        if (submitter.getId().equals(forMember.getId())) {
            throw new BusinessException("You cannot submit a testimonial for yourself");
        }

        Testimonial t = new Testimonial();
        t.setReferralId(request.referralId());
        t.setSubmittedByMember(submitter);
        t.setForMember(forMember);
        t.setContent(request.content().trim());
        t.setApprovalStatus(ApprovalStatus.PENDING);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Testimonial submitted for approval",
                        TestimonialResponse.from(testimonialRepository.save(t))));
    }

    @GetMapping("/testimonials")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<TestimonialResponse>>> list(
            @AuthenticationPrincipal CustomUserDetails principal) {
        boolean isAdmin = principal.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_SUPER_ADMIN") ||
                a.getAuthority().equals("ROLE_REGION_ADMIN") ||
                a.getAuthority().equals("ROLE_CHAPTER_ADMIN"));
        ApprovalStatus filter = isAdmin ? null : ApprovalStatus.APPROVED;
        List<TestimonialResponse> list = testimonialRepository.findAllWithDetails(filter).stream()
                .map(TestimonialResponse::from)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PatchMapping("/admin/testimonials/{id}/approve")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHAPTER_ADMIN')")
    @Transactional
    public ResponseEntity<ApiResponse<TestimonialResponse>> approve(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        Testimonial t = testimonialRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Testimonial not found"));
        t.setApprovalStatus(ApprovalStatus.APPROVED);
        t.setApprovedBy(principal.getUserId());
        t.setApprovedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok("Testimonial approved",
                TestimonialResponse.from(testimonialRepository.save(t))));
    }

    @PatchMapping("/admin/testimonials/{id}/reject")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHAPTER_ADMIN')")
    @Transactional
    public ResponseEntity<ApiResponse<TestimonialResponse>> reject(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        Testimonial t = testimonialRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Testimonial not found"));
        t.setApprovalStatus(ApprovalStatus.REJECTED);
        t.setApprovedBy(principal.getUserId());
        t.setApprovedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok("Testimonial rejected",
                TestimonialResponse.from(testimonialRepository.save(t))));
    }

    public record SubmitTestimonialRequest(
            UUID referralId,
            @NotNull(message = "Recipient member ID is required")
            UUID forMemberId,
            @NotBlank(message = "Testimonial content is required")
            @Size(max = 1500)
            String content
    ) {}

    public record TestimonialResponse(
            UUID id,
            UUID referralId,
            String submittedByName,
            String submittedByBusiness,
            String forMemberName,
            String forMemberBusiness,
            String content,
            ApprovalStatus approvalStatus,
            boolean featured,
            Instant createdAt
    ) {
        public static TestimonialResponse from(Testimonial t) {
            return new TestimonialResponse(
                    t.getId(),
                    t.getReferralId(),
                    t.getSubmittedByMember().getUser().getFullName(),
                    t.getSubmittedByMember().getBusinessName(),
                    t.getForMember().getUser().getFullName(),
                    t.getForMember().getBusinessName(),
                    t.getContent(),
                    t.getApprovalStatus(),
                    t.isFeatured(),
                    t.getCreatedAt()
            );
        }
    }
}
