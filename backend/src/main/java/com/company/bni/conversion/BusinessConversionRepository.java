package com.company.bni.conversion;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BusinessConversionRepository extends JpaRepository<BusinessConversion, UUID> {

    Optional<BusinessConversion> findByReferralId(UUID referralId);

    @Query("""
            SELECT c FROM BusinessConversion c
            JOIN FETCH c.referral r
            JOIN FETCH r.chapter ch
            JOIN FETCH ch.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            WHERE c.id = :id
            """)
    Optional<BusinessConversion> findByIdWithDetails(@Param("id") UUID id);

    @Query("""
            SELECT c FROM BusinessConversion c
            JOIN FETCH c.referral r
            JOIN FETCH r.chapter ch
            JOIN FETCH ch.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            WHERE (:status IS NULL OR c.verificationStatus = :status)
            ORDER BY c.createdAt DESC
            """)
    List<BusinessConversion> findAllByStatus(@Param("status") VerificationStatus status);

    @Query("""
            SELECT c FROM BusinessConversion c
            JOIN FETCH c.referral r
            JOIN FETCH r.chapter ch
            JOIN FETCH ch.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            WHERE ch.id IN :chapterIds
              AND (:status IS NULL OR c.verificationStatus = :status)
            ORDER BY c.createdAt DESC
            """)
    List<BusinessConversion> findByChapterIdsAndStatus(
            @Param("chapterIds") List<UUID> chapterIds,
            @Param("status") VerificationStatus status
    );

    @Query("""
            SELECT c FROM BusinessConversion c
            JOIN FETCH c.referral r
            JOIN FETCH r.chapter ch
            JOIN FETCH ch.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            WHERE (refM.id = :memberId OR recM.id = :memberId)
              AND (:status IS NULL OR c.verificationStatus = :status)
            ORDER BY c.createdAt DESC
            """)
    List<BusinessConversion> findForMember(
            @Param("memberId") UUID memberId,
            @Param("status") VerificationStatus status
    );

    @Query("""
            SELECT c FROM BusinessConversion c
            JOIN FETCH c.referral r
            JOIN FETCH r.chapter ch
            JOIN FETCH ch.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            ORDER BY c.createdAt DESC
            """)
    List<BusinessConversion> findAllWithDetails();

    @Query("""
            SELECT c FROM BusinessConversion c
            JOIN FETCH c.referral r
            JOIN FETCH r.chapter ch
            JOIN FETCH ch.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            WHERE ch.id IN :chapterIds
            ORDER BY c.createdAt DESC
            """)
    List<BusinessConversion> findByChapterIdsWithDetails(@Param("chapterIds") List<UUID> chapterIds);

    @Query("""
            SELECT c FROM BusinessConversion c
            JOIN FETCH c.referral r
            JOIN FETCH r.chapter ch
            JOIN FETCH ch.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            WHERE (refM.id = :memberId OR recM.id = :memberId)
            ORDER BY c.createdAt DESC
            """)
    List<BusinessConversion> findAllForMemberWithDetails(@Param("memberId") UUID memberId);
}
