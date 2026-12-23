package com.company.bni.member;

import com.company.bni.common.dto.ApiResponse;
import com.company.bni.member.dto.CreateMemberRequest;
import com.company.bni.member.dto.MemberPhotoRequest;
import com.company.bni.member.dto.MemberResponse;
import com.company.bni.member.dto.MemberStatusRequest;
import com.company.bni.member.dto.UpdateMemberRequest;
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
public class MemberController {

    private final MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    @PostMapping("/admin/members")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHAPTER_ADMIN')")
    public ResponseEntity<ApiResponse<MemberResponse>> create(
            @Valid @RequestBody CreateMemberRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Member onboarded", memberService.create(request, principal)));
    }

    @GetMapping("/members")
    public ResponseEntity<ApiResponse<List<MemberResponse>>> searchDirectory(
            @RequestParam(required = false) UUID chapterId,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) MemberStatus status,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(
                memberService.searchDirectory(chapterId, categoryId, status, search, principal)
        ));
    }

    @GetMapping("/members/{memberId}")
    public ResponseEntity<ApiResponse<MemberResponse>> getById(
            @PathVariable UUID memberId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(memberService.getById(memberId, principal)));
    }

    @PutMapping("/members/{memberId}")
    public ResponseEntity<ApiResponse<MemberResponse>> update(
            @PathVariable UUID memberId,
            @Valid @RequestBody UpdateMemberRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Member updated", memberService.update(memberId, request, principal)));
    }

    @PatchMapping("/admin/members/{memberId}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHAPTER_ADMIN')")
    public ResponseEntity<ApiResponse<MemberResponse>> updateStatus(
            @PathVariable UUID memberId,
            @Valid @RequestBody MemberStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Member status updated",
                memberService.updateStatus(memberId, request.status(), principal)));
    }

    @PatchMapping("/members/{memberId}/photo")
    public ResponseEntity<ApiResponse<MemberResponse>> updatePhoto(
            @PathVariable UUID memberId,
            @Valid @RequestBody MemberPhotoRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok("Profile photo updated",
                memberService.updatePhoto(memberId, request.profilePhotoUrl(), principal)));
    }
}
