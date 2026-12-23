package com.company.bni.media;

import com.company.bni.common.dto.ApiResponse;
import com.company.bni.media.MediaDtos.*;
import com.company.bni.security.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/media")
public class MediaController {

    private final MediaService mediaService;

    public MediaController(MediaService mediaService) {
        this.mediaService = mediaService;
    }

    @PostMapping(value = "/posts", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<MediaPostResponse>> createPost(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "postType", defaultValue = "POST") String postType,
            @RequestParam(value = "caption", required = false) String caption,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Published to BNI Media", mediaService.createPost(file, postType, caption, principal)));
    }

    @GetMapping("/posts")
    public ResponseEntity<ApiResponse<List<MediaPostResponse>>> listPosts(
            @RequestParam(value = "type", required = false) String type,
            @RequestParam(value = "savedOnly", defaultValue = "false") boolean savedOnly,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(mediaService.listPosts(type, savedOnly, principal)));
    }

    @PostMapping("/posts/{postId}/like")
    public ResponseEntity<ApiResponse<MediaPostResponse>> toggleLike(
            @PathVariable UUID postId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(mediaService.toggleLike(postId, principal)));
    }

    @PostMapping("/posts/{postId}/save")
    public ResponseEntity<ApiResponse<MediaPostResponse>> toggleSave(
            @PathVariable UUID postId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(mediaService.toggleSave(postId, principal)));
    }

    @PostMapping("/posts/{postId}/comments")
    public ResponseEntity<ApiResponse<MediaPostResponse>> addComment(
            @PathVariable UUID postId,
            @Valid @RequestBody AddCommentRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(mediaService.addComment(postId, request.content(), principal)));
    }

    @DeleteMapping("/posts/{postId}")
    public ResponseEntity<ApiResponse<Void>> deletePost(
            @PathVariable UUID postId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        mediaService.deletePost(postId, principal);
        return ResponseEntity.ok(ApiResponse.ok("Post deleted", null));
    }

    @PostMapping(value = "/stories", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<StoryResponse>> createStory(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "caption", required = false) String caption,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Story posted", mediaService.createStory(file, caption, principal)));
    }

    @GetMapping("/stories")
    public ResponseEntity<ApiResponse<List<StoryResponse>>> listStories() {
        return ResponseEntity.ok(ApiResponse.ok(mediaService.listActiveStories()));
    }

    @GetMapping("/messages/partners")
    public ResponseEntity<ApiResponse<List<ChatPartnerResponse>>> listPartners(
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(mediaService.listChatPartners(principal)));
    }

    @GetMapping("/messages/{partnerUserId}")
    public ResponseEntity<ApiResponse<List<MessageResponse>>> listMessages(
            @PathVariable UUID partnerUserId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(mediaService.listMessages(partnerUserId, principal)));
    }

    @PostMapping("/messages")
    public ResponseEntity<ApiResponse<MessageResponse>> sendMessage(
            @Valid @RequestBody SendMessageRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(mediaService.sendMessage(request, principal)));
    }

    @GetMapping("/files/{filename}")
    public ResponseEntity<Resource> serveFile(
            @PathVariable String filename,
            @RequestParam(value = "download", defaultValue = "false") boolean download) {
        Resource resource = mediaService.loadFileResource(filename);
        String contentType = "application/octet-stream";
        try {
            String detected = Files.probeContentType(resource.getFile().toPath());
            if (detected != null) contentType = detected;
        } catch (Exception ignored) {}

        ResponseEntity.BodyBuilder builder = ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType));
        if (download) {
            builder.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"");
        }
        return builder.body(resource);
    }
}
