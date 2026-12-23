package com.company.bni.media;

import com.company.bni.common.exception.BusinessException;
import com.company.bni.common.exception.ResourceNotFoundException;
import com.company.bni.media.MediaDtos.*;
import com.company.bni.member.Member;
import com.company.bni.member.MemberRepository;
import com.company.bni.member.MemberStatus;
import com.company.bni.notification.NotificationService;
import com.company.bni.security.CustomUserDetails;
import com.company.bni.user.User;
import com.company.bni.user.UserRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class MediaService {

    private final Path uploadDir;
    private final MediaPostRepository postRepository;
    private final MediaPostLikeRepository likeRepository;
    private final MediaPostSaveRepository saveRepository;
    private final MediaPostCommentRepository commentRepository;
    private final MediaStoryRepository storyRepository;
    private final MediaMessageRepository messageRepository;
    private final MemberRepository memberRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final CloudinaryStorageService cloudinaryStorageService;

    public MediaService(MediaPostRepository postRepository,
                        MediaPostLikeRepository likeRepository,
                        MediaPostSaveRepository saveRepository,
                        MediaPostCommentRepository commentRepository,
                        MediaStoryRepository storyRepository,
                        MediaMessageRepository messageRepository,
                        MemberRepository memberRepository,
                        UserRepository userRepository,
                        NotificationService notificationService,
                        CloudinaryStorageService cloudinaryStorageService) {
        this.uploadDir = Paths.get("uploads", "media").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadDir);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize media upload directory", ex);
        }
        this.postRepository = postRepository;
        this.likeRepository = likeRepository;
        this.saveRepository = saveRepository;
        this.commentRepository = commentRepository;
        this.storyRepository = storyRepository;
        this.messageRepository = messageRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.cloudinaryStorageService = cloudinaryStorageService;
    }

    @Transactional
    public MediaPostResponse createPost(MultipartFile file, String postType, String caption, CustomUserDetails principal) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Please select an image or video file to upload");
        }
        String normalizedType = (postType != null && postType.equalsIgnoreCase("REEL")) ? "REEL" : "POST";
        String mediaUrl = cloudinaryStorageService.isEnabled()
                ? cloudinaryStorageService.upload(file, "bni_media/posts")
                : "/api/v1/media/files/" + storeFile(file);

        MediaPost post = new MediaPost();
        post.setAuthorUserId(principal.getUserId());
        post.setPostType(normalizedType);
        post.setMediaUrl(mediaUrl);
        post.setMediaMimeType(file.getContentType());
        post.setCaption(caption != null ? caption.trim() : null);
        post = postRepository.save(post);

        return toPostResponse(post, principal.getUserId());
    }

    @Transactional(readOnly = true)
    public List<MediaPostResponse> listPosts(String postType, boolean savedOnly, CustomUserDetails principal) {
        UUID viewerId = principal.getUserId();
        List<MediaPost> posts;
        if (savedOnly) {
            List<UUID> savedIds = saveRepository.findByUserIdOrderByCreatedAtDesc(viewerId)
                    .stream().map(MediaPostSave::getPostId).toList();
            if (savedIds.isEmpty()) return List.of();
            posts = postRepository.findByIdInOrderByCreatedAtDesc(savedIds);
        } else if (postType != null && !postType.isBlank() && !postType.equalsIgnoreCase("ALL")) {
            posts = postRepository.findByPostTypeOrderByCreatedAtDesc(postType.toUpperCase());
        } else {
            posts = postRepository.findAllByOrderByCreatedAtDesc();
        }
        return posts.stream().map(p -> toPostResponse(p, viewerId)).toList();
    }

    @Transactional
    public MediaPostResponse toggleLike(UUID postId, CustomUserDetails principal) {
        MediaPost post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        UUID userId = principal.getUserId();
        Optional<MediaPostLike> existing = likeRepository.findByPostIdAndUserId(postId, userId);
        if (existing.isPresent()) {
            likeRepository.delete(existing.get());
        } else {
            likeRepository.save(new MediaPostLike(postId, userId));
        }
        return toPostResponse(post, userId);
    }

    @Transactional
    public MediaPostResponse toggleSave(UUID postId, CustomUserDetails principal) {
        MediaPost post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        UUID userId = principal.getUserId();
        Optional<MediaPostSave> existing = saveRepository.findByPostIdAndUserId(postId, userId);
        if (existing.isPresent()) {
            saveRepository.delete(existing.get());
        } else {
            saveRepository.save(new MediaPostSave(postId, userId));
        }
        return toPostResponse(post, userId);
    }

    @Transactional
    public MediaPostResponse addComment(UUID postId, String content, CustomUserDetails principal) {
        MediaPost post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        commentRepository.save(new MediaPostComment(postId, principal.getUserId(), content.trim()));
        return toPostResponse(post, principal.getUserId());
    }

    @Transactional
    public void deletePost(UUID postId, CustomUserDetails principal) {
        MediaPost post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN") || a.getAuthority().equals("ROLE_CHAPTER_ADMIN"));
        if (!isAdmin && !post.getAuthorUserId().equals(principal.getUserId())) {
            throw new AccessDeniedException("Only the author or an admin can delete this post");
        }
        postRepository.delete(post);
    }

    @Transactional
    public StoryResponse createStory(MultipartFile file, String caption, CustomUserDetails principal) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Please select an image or short video for your story");
        }
        String mediaUrl = cloudinaryStorageService.isEnabled()
                ? cloudinaryStorageService.upload(file, "bni_media/stories")
                : "/api/v1/media/files/" + storeFile(file);
        MediaStory story = new MediaStory();
        story.setAuthorUserId(principal.getUserId());
        story.setMediaUrl(mediaUrl);
        story.setMediaMimeType(file.getContentType());
        story.setCaption(caption != null ? caption.trim() : null);
        story.setExpiresAt(Instant.now().plus(24, ChronoUnit.HOURS));
        story = storyRepository.save(story);
        return toStoryResponse(story);
    }

    @Transactional(readOnly = true)
    public List<StoryResponse> listActiveStories() {
        return storyRepository.findByExpiresAtAfterOrderByCreatedAtDesc(Instant.now())
                .stream().map(this::toStoryResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ChatPartnerResponse> listChatPartners(CustomUserDetails principal) {
        UUID me = principal.getUserId();
        List<Member> activeMembers = memberRepository.findAllByStatusWithDetails(MemberStatus.ACTIVE);
        List<ChatPartnerResponse> partners = new ArrayList<>();
        for (Member m : activeMembers) {
            UUID partnerUserId = m.getUser().getId();
            if (!partnerUserId.equals(me)) {
                long unread = messageRepository.countBySenderUserIdAndRecipientUserIdAndReadAtIsNull(partnerUserId, me);
                partners.add(new ChatPartnerResponse(
                        partnerUserId,
                        m.getUser().getFullName(),
                        m.getBusinessName(),
                        m.getCategory().getName(),
                        m.getProfilePhotoUrl(),
                        unread
                ));
            }
        }
        return partners;
    }

    @Transactional
    public List<MessageResponse> listMessages(UUID partnerUserId, CustomUserDetails principal) {
        UUID me = principal.getUserId();
        List<MediaMessage> messages = messageRepository.findConversation(me, partnerUserId);
        Instant now = Instant.now();
        boolean changed = false;
        for (MediaMessage msg : messages) {
            if (msg.getRecipientUserId().equals(me) && msg.getReadAt() == null) {
                msg.setReadAt(now);
                changed = true;
            }
        }
        if (changed) {
            messageRepository.saveAll(messages);
        }
        return messages.stream()
                .map(m -> new MessageResponse(
                        m.getId(), m.getSenderUserId(), m.getRecipientUserId(),
                        m.getContent(), m.getReadAt(), m.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public MessageResponse sendMessage(SendMessageRequest request, CustomUserDetails principal) {
        UUID senderId = principal.getUserId();
        if (senderId.equals(request.recipientUserId())) {
            throw new BusinessException("You cannot message yourself");
        }
        userRepository.findById(request.recipientUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Recipient user not found"));

        MediaMessage msg = new MediaMessage();
        msg.setSenderUserId(senderId);
        msg.setRecipientUserId(request.recipientUserId());
        msg.setContent(request.content().trim());
        msg = messageRepository.save(msg);

        String senderName = userRepository.findById(senderId).map(User::getFullName).orElse("Member");
        notificationService.notifyUser(
                request.recipientUserId(),
                "BNI_MEDIA_MESSAGE",
                "New Message from " + senderName,
                msg.getContent().length() > 80 ? msg.getContent().substring(0, 80) + "..." : msg.getContent(),
                msg.getId()
        );

        return new MessageResponse(
                msg.getId(), msg.getSenderUserId(), msg.getRecipientUserId(),
                msg.getContent(), msg.getReadAt(), msg.getCreatedAt()
        );
    }

    public Resource loadFileResource(String filename) {
        if (filename == null || filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            throw new BusinessException("Invalid filename", HttpStatus.BAD_REQUEST);
        }
        try {
            Path file = uploadDir.resolve(filename).normalize();
            Resource resource = new UrlResource(file.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Media file not found");
            }
            return resource;
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Media file not found");
        }
    }

    private String storeFile(MultipartFile file) {
        String original = file.getOriginalFilename();
        String ext = "";
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf(".")).replaceAll("[^a-zA-Z0-9.]", "");
        }
        if (ext.isBlank()) {
            ext = ".bin";
        }
        String storedName = UUID.randomUUID() + ext;
        try {
            Files.copy(file.getInputStream(), uploadDir.resolve(storedName), StandardCopyOption.REPLACE_EXISTING);
            return storedName;
        } catch (IOException ex) {
            throw new BusinessException("Failed to save uploaded media file", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private AuthorInfo resolveAuthor(UUID userId) {
        Optional<Member> memberOpt = memberRepository.findByUserId(userId);
        if (memberOpt.isPresent()) {
            Member m = memberOpt.get();
            return new AuthorInfo(
                    userId,
                    m.getUser().getFullName(),
                    m.getBusinessName(),
                    m.getCategory().getName(),
                    m.getProfilePhotoUrl()
            );
        }
        User u = userRepository.findById(userId).orElse(null);
        return new AuthorInfo(userId, u != null ? u.getFullName() : "Member", "BNI Sadhum", "Administration", null);
    }

    private MediaPostResponse toPostResponse(MediaPost post, UUID viewerId) {
        AuthorInfo author = resolveAuthor(post.getAuthorUserId());
        long likes = likeRepository.countByPostId(post.getId());
        long commentsCount = commentRepository.countByPostId(post.getId());
        boolean liked = likeRepository.existsByPostIdAndUserId(post.getId(), viewerId);
        boolean saved = saveRepository.existsByPostIdAndUserId(post.getId(), viewerId);
        List<CommentResponse> comments = commentRepository.findByPostIdOrderByCreatedAtAsc(post.getId())
                .stream()
                .map(c -> {
                    AuthorInfo cAuthor = resolveAuthor(c.getUserId());
                    return new CommentResponse(
                            c.getId(), c.getUserId(), cAuthor.fullName(), cAuthor.profilePhotoUrl(),
                            c.getContent(), c.getCreatedAt()
                    );
                })
                .toList();

        return new MediaPostResponse(
                post.getId(), post.getPostType(), post.getMediaUrl(), post.getMediaMimeType(),
                post.getCaption(), author, likes, commentsCount, liked, saved, comments, post.getCreatedAt()
        );
    }

    private StoryResponse toStoryResponse(MediaStory story) {
        return new StoryResponse(
                story.getId(), story.getMediaUrl(), story.getMediaMimeType(),
                story.getCaption(), resolveAuthor(story.getAuthorUserId()),
                story.getExpiresAt(), story.getCreatedAt()
        );
    }
}
