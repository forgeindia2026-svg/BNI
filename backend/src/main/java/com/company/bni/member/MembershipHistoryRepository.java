package com.company.bni.member;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MembershipHistoryRepository extends JpaRepository<MembershipHistory, UUID> {
    List<MembershipHistory> findByMemberIdOrderByChangedAtDesc(UUID memberId);
}
