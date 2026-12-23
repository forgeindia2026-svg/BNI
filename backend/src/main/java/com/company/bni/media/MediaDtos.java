package com.company.bni.media;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public class MediaDtos {

    public record AuthorInfo(
            UUID userId,
            String fullName,
            String businessName,
            String categoryName,
            String profilePhotoUrl
    ) {}

    public record CommentResponse(
            UUID id,
            UUID userId,
            String authorName,
            String authorPhotoUrl,
            String content,
            Instant createdAt
    ) {}

    public record MediaPostResponse(
            UUID id,
            String postType,
            String mediaUrl,
            String mediaMimeType,
            String caption,
            AuthorInfo author,
            long likesCount,
            long commentsCount,
            boolean likedByMe,
            boolean savedByMe,
            List<CommentResponse> comments,
            Instant createdAt
    ) {}

    public record StoryResponse(
            UUID id,
            String mediaUrl,
            String mediaMimeType,
            String caption,
            AuthorInfo author,
            Instant expiresAt,
            Instant createdAt
    ) {}

    public record ChatPartnerResponse(
            UUID userId,
            String fullName,
            String businessName,
            String categoryName,
            String profilePhotoUrl,
            long unreadCount
    ) {}

    public record MessageResponse(
            UUID id,
            UUID senderUserId,
            UUID recipientUserId,
            String content,
            Instant readAt,
            Instant createdAt
    ) {}

    public record AddCommentRequest(
            @NotBlank(message = "Comment cannot be empty")
            @Size(max = 1000)
            String content
    ) {}

    public record SendMessageRequest(
            @NotNull(message = "Recipient user ID is required")
            UUID recipientUserId,
            @NotBlank(message = "Message cannot be empty")
            @Size(max = 2000)
            String content
    ) {}
}
