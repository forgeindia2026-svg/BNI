package com.company.bni.referral;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ReferralFollowupRepository extends JpaRepository<ReferralFollowup, UUID> {
    List<ReferralFollowup> findByReferralIdOrderByDueAtAsc(UUID referralId);
}
