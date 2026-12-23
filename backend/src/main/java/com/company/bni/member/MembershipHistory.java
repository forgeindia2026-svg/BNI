package com.company.bni.member;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "membership_history")
public class MembershipHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "member_id", nullable = false)
    private UUID memberId;

    @Column(name = "old_chapter_id")
    private UUID oldChapterId;

    @Column(name = "new_chapter_id")
    private UUID newChapterId;

    @Column(name = "old_category_id")
    private UUID oldCategoryId;

    @Column(name = "new_category_id")
    private UUID newCategoryId;

    @Column(length = 500)
    private String reason;

    @Column(name = "changed_by")
    private UUID changedBy;

    @Column(name = "changed_at", nullable = false, updatable = false)
    private Instant changedAt = Instant.now();

    public MembershipHistory() {}

    public MembershipHistory(UUID memberId, UUID oldChapterId, UUID newChapterId,
                             UUID oldCategoryId, UUID newCategoryId, String reason, UUID changedBy) {
        this.memberId = memberId;
        this.oldChapterId = oldChapterId;
        this.newChapterId = newChapterId;
        this.oldCategoryId = oldCategoryId;
        this.newCategoryId = newCategoryId;
        this.reason = reason;
        this.changedBy = changedBy;
    }

    public UUID getId() { return id; }
    public UUID getMemberId() { return memberId; }
    public UUID getOldChapterId() { return oldChapterId; }
    public UUID getNewChapterId() { return newChapterId; }
    public UUID getOldCategoryId() { return oldCategoryId; }
    public UUID getNewCategoryId() { return newCategoryId; }
    public String getReason() { return reason; }
    public UUID getChangedBy() { return changedBy; }
    public Instant getChangedAt() { return changedAt; }
}
