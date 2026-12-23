package com.company.bni.region;

import com.company.bni.user.User;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "region_admin_assignments")
public class RegionAdminAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "region_id", nullable = false)
    private Region region;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "assigned_at", nullable = false, updatable = false)
    private Instant assignedAt = Instant.now();

    public UUID getId() { return id; }
    public Region getRegion() { return region; }
    public void setRegion(Region region) { this.region = region; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Instant getAssignedAt() { return assignedAt; }
}
