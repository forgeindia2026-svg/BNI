package com.company.bni.referral;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "referral_status_history")
public class ReferralStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "referral_id", nullable = false)
    private UUID referralId;

    @Enumerated(EnumType.STRING)
    @Column(name = "old_status", length = 40)
    private ReferralStatus oldStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, length = 40)
    private ReferralStatus newStatus;

    @Column(length = 1000)
    private String comment;

    @Column(name = "updated_by")
    private UUID updatedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public ReferralStatusHistory() {}

    public ReferralStatusHistory(UUID referralId, ReferralStatus oldStatus, ReferralStatus newStatus,
                                 String comment, UUID updatedBy) {
        this.referralId = referralId;
        this.oldStatus = oldStatus;
        this.newStatus = newStatus;
        this.comment = comment;
        this.updatedBy = updatedBy;
    }

    public UUID getId() { return id; }
    public UUID getReferralId() { return referralId; }
    public ReferralStatus getOldStatus() { return oldStatus; }
    public ReferralStatus getNewStatus() { return newStatus; }
    public String getComment() { return comment; }
    public UUID getUpdatedBy() { return updatedBy; }
    public Instant getCreatedAt() { return createdAt; }
}
