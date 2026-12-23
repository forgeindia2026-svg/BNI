package com.company.bni.chapter;

import com.company.bni.chapter.dto.ChapterRequest;
import com.company.bni.chapter.dto.ChapterResponse;
import com.company.bni.chapter.dto.ChapterStatusRequest;
import com.company.bni.common.dto.ApiResponse;
import com.company.bni.region.dto.AssignAdminRequest;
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
@RequestMapping("/api/v1/admin/chapters")
public class ChapterController {

    private final ChapterService chapterService;

    public ChapterController(ChapterService chapterService) {
        this.chapterService = chapterService;
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ChapterResponse>> create(@Valid @RequestBody ChapterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Chapter created", chapterService.create(request)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'REGION_ADMIN', 'CHAPTER_ADMIN')")
    public ResponseEntity<ApiResponse<List<ChapterResponse>>> list(
            @RequestParam(required = false) UUID regionId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(chapterService.listForUser(regionId, principal)));
    }

    @GetMapping("/{chapterId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'REGION_ADMIN', 'CHAPTER_ADMIN')")
    public ResponseEntity<ApiResponse<ChapterResponse>> getById(
            @PathVariable UUID chapterId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(chapterService.getById(chapterId, principal)));
    }

    @PutMapping("/{chapterId}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ChapterResponse>> update(
            @PathVariable UUID chapterId,
            @Valid @RequestBody ChapterRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Chapter updated", chapterService.update(chapterId, request)));
    }

    @PatchMapping("/{chapterId}/status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ChapterResponse>> updateStatus(
            @PathVariable UUID chapterId,
            @Valid @RequestBody ChapterStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Chapter status updated", chapterService.updateStatus(chapterId, request.status())));
    }

    @PostMapping("/{chapterId}/admins")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> assignAdmin(
            @PathVariable UUID chapterId,
            @Valid @RequestBody AssignAdminRequest request) {
        chapterService.assignAdmin(chapterId, request.userId());
        return ResponseEntity.ok(ApiResponse.message("Chapter admin assigned"));
    }
}
