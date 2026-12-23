package com.company.bni.announcement;

import com.company.bni.common.dto.ApiResponse;
import com.company.bni.security.CustomUserDetails;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class AnnouncementController {

    private final AnnouncementRepository announcementRepository;

    public AnnouncementController(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    @PostMapping("/admin/announcements")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'REGION_ADMIN', 'CHAPTER_ADMIN')")
    public ResponseEntity<ApiResponse<AnnouncementResponse>> publish(
            @Valid @RequestBody CreateAnnouncementRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        Announcement a = new Announcement();
        a.setRegionId(request.regionId());
        a.setChapterId(request.chapterId());
        a.setTitle(request.title().trim());
        a.setBody(request.body().trim());
        a.setPublishedBy(principal.getUserId());
        a.setStatus("ACTIVE");
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Announcement published",
                        AnnouncementResponse.from(announcementRepository.save(a))));
    }

    @GetMapping("/announcements")
    public ResponseEntity<ApiResponse<List<AnnouncementResponse>>> list() {
        List<AnnouncementResponse> items = announcementRepository
                .findByStatusOrderByPublishedAtDesc("ACTIVE")
                .stream()
                .map(AnnouncementResponse::from)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(items));
    }

    public record CreateAnnouncementRequest(
            UUID regionId,
            UUID chapterId,
            @NotBlank(message = "Title is required")
            @Size(max = 200)
            String title,
            @NotBlank(message = "Announcement body is required")
            @Size(max = 2000)
            String body
    ) {}

    public record AnnouncementResponse(
            UUID id,
            UUID regionId,
            UUID chapterId,
            String title,
            String body,
            Instant publishedAt
    ) {
        public static AnnouncementResponse from(Announcement a) {
            return new AnnouncementResponse(
                    a.getId(), a.getRegionId(), a.getChapterId(), a.getTitle(), a.getBody(), a.getPublishedAt()
            );
        }
    }
}
