package com.company.bni.referral;

import com.company.bni.chapter.Chapter;
import com.company.bni.member.Member;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "referrals")
public class Referral {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "referral_number", nullable = false, unique = true, length = 40)
    private String referralNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "chapter_id", nullable = false)
    private Chapter chapter;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "referring_member_id", nullable = false)
    private Member referringMember;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipient_member_id", nullable = false)
    private Member recipientMember;

    @Column(name = "customer_name", length = 150)
    private String customerName;

    @Column(name = "customer_phone", length = 30)
    private String customerPhone;

    @Column(name = "customer_email", length = 255)
    private String customerEmail;

    @Column(nullable = false, length = 255)
    private String requirement;

    @Column(length = 2000)
    private String description;

    @Column(name = "estimated_value", precision = 14, scale = 2)
    private BigDecimal estimatedValue;

    @Column(name = "quoted_value", precision = 14, scale = 2)
    private BigDecimal quotedValue;

    @Column(name = "preferred_contact_time", length = 100)
    private String preferredContactTime;

    @Column(length = 1000)
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ReferralStatus status = ReferralStatus.NEW;

    @Column(name = "public_token_hash", nullable = false, unique = true, length = 255)
    private String publicTokenHash;

    @Column(name = "customer_consent_given", nullable = false)
    private boolean customerConsentGiven = false;

    @Column(name = "customer_submitted_at")
    private Instant customerSubmittedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getReferralNumber() { return referralNumber; }
    public void setReferralNumber(String referralNumber) { this.referralNumber = referralNumber; }
    public Chapter getChapter() { return chapter; }
    public void setChapter(Chapter chapter) { this.chapter = chapter; }
    public Member getReferringMember() { return referringMember; }
    public void setReferringMember(Member referringMember) { this.referringMember = referringMember; }
    public Member getRecipientMember() { return recipientMember; }
    public void setRecipientMember(Member recipientMember) { this.recipientMember = recipientMember; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public String getRequirement() { return requirement; }
    public void setRequirement(String requirement) { this.requirement = requirement; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getEstimatedValue() { return estimatedValue; }
    public void setEstimatedValue(BigDecimal estimatedValue) { this.estimatedValue = estimatedValue; }
    public BigDecimal getQuotedValue() { return quotedValue; }
    public void setQuotedValue(BigDecimal quotedValue) { this.quotedValue = quotedValue; }
    public String getPreferredContactTime() { return preferredContactTime; }
    public void setPreferredContactTime(String preferredContactTime) { this.preferredContactTime = preferredContactTime; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public ReferralStatus getStatus() { return status; }
    public void setStatus(ReferralStatus status) { this.status = status; }
    public String getPublicTokenHash() { return publicTokenHash; }
    public void setPublicTokenHash(String publicTokenHash) { this.publicTokenHash = publicTokenHash; }
    public boolean isCustomerConsentGiven() { return customerConsentGiven; }
    public void setCustomerConsentGiven(boolean customerConsentGiven) { this.customerConsentGiven = customerConsentGiven; }
    public Instant getCustomerSubmittedAt() { return customerSubmittedAt; }
    public void setCustomerSubmittedAt(Instant customerSubmittedAt) { this.customerSubmittedAt = customerSubmittedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
