package com.company.bni.notification;

import com.company.bni.common.exception.ResourceNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    /**
     * Best-effort notification creation: never fails the caller's business transaction.
     */
    public void notifyUser(UUID userId, String type, String title, String message, UUID referenceId) {
        try {
            Notification n = new Notification();
            n.setUserId(userId);
            n.setType(type);
            n.setTitle(title);
            n.setMessage(message);
            n.setReferenceId(referenceId);
            notificationRepository.save(n);
        } catch (Exception ex) {
            log.warn("Failed to create notification for user {}: {}", userId, ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public NotificationListResponse listForUser(UUID userId) {
        List<NotificationItem> items = notificationRepository.findTop50ByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(NotificationItem::from).toList();
        long unreadCount = notificationRepository.countByUserIdAndReadAtIsNull(userId);
        return new NotificationListResponse(unreadCount, items);
    }

    @Transactional
    public void markRead(UUID notificationId, UUID userId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!n.getUserId().equals(userId)) {
            throw new AccessDeniedException("Not authorised to update this notification");
        }
        if (n.getReadAt() == null) {
            n.setReadAt(Instant.now());
            notificationRepository.save(n);
        }
    }

    @Transactional
    public void markAllRead(UUID userId) {
        notificationRepository.markAllReadByUserId(userId, Instant.now());
    }

    public record NotificationItem(
            UUID id,
            String type,
            String title,
            String message,
            UUID referenceId,
            Instant readAt,
            Instant createdAt
    ) {
        public static NotificationItem from(Notification n) {
            return new NotificationItem(
                    n.getId(), n.getType(), n.getTitle(), n.getMessage(),
                    n.getReferenceId(), n.getReadAt(), n.getCreatedAt()
            );
        }
    }

    public record NotificationListResponse(long unreadCount, List<NotificationItem> items) {}
}
