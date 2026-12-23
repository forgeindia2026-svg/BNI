package com.company.bni.referral;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReferralRepository extends JpaRepository<Referral, UUID> {

    Optional<Referral> findByPublicTokenHash(String publicTokenHash);

    boolean existsByReferralNumber(String referralNumber);

    @Query("""
            SELECT r FROM Referral r
            JOIN FETCH r.chapter c
            JOIN FETCH c.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            JOIN FETCH recM.category recCat
            WHERE r.id = :id
            """)
    Optional<Referral> findByIdWithDetails(@Param("id") UUID id);

    @Query("""
            SELECT r FROM Referral r
            JOIN FETCH r.chapter c
            JOIN FETCH c.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            JOIN FETCH recM.category recCat
            WHERE (:status IS NULL OR r.status = :status)
              AND (:chapterIds IS NULL OR c.id IN :chapterIds)
            ORDER BY r.createdAt DESC
            """)
    List<Referral> findByChapterIdsAndStatus(
            @Param("chapterIds") List<UUID> chapterIds,
            @Param("status") ReferralStatus status
    );

    @Query("""
            SELECT r FROM Referral r
            JOIN FETCH r.chapter c
            JOIN FETCH c.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            JOIN FETCH recM.category recCat
            WHERE (:status IS NULL OR r.status = :status)
            ORDER BY r.createdAt DESC
            """)
    List<Referral> findAllByStatus(@Param("status") ReferralStatus status);

    @Query("""
            SELECT r FROM Referral r
            JOIN FETCH r.chapter c
            JOIN FETCH c.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            JOIN FETCH recM.category recCat
            WHERE (
                (:direction = 'GIVEN' AND refM.id = :memberId)
                OR (:direction = 'RECEIVED' AND recM.id = :memberId)
                OR (:direction = 'ALL' AND (refM.id = :memberId OR recM.id = :memberId))
            )
            AND (:status IS NULL OR r.status = :status)
            ORDER BY r.createdAt DESC
            """)
    List<Referral> findForMember(
            @Param("memberId") UUID memberId,
            @Param("direction") String direction,
            @Param("status") ReferralStatus status
    );

    @Query("""
            SELECT r FROM Referral r
            JOIN FETCH r.chapter c
            JOIN FETCH c.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            JOIN FETCH recM.category recCat
            ORDER BY r.createdAt DESC
            """)
    List<Referral> findAllWithDetails();

    @Query("""
            SELECT r FROM Referral r
            JOIN FETCH r.chapter c
            JOIN FETCH c.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            JOIN FETCH recM.category recCat
            WHERE c.id IN :chapterIds
            ORDER BY r.createdAt DESC
            """)
    List<Referral> findByChapterIdsWithDetails(@Param("chapterIds") List<UUID> chapterIds);

    @Query("""
            SELECT r FROM Referral r
            JOIN FETCH r.chapter c
            JOIN FETCH c.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            JOIN FETCH recM.category recCat
            WHERE (refM.id = :memberId OR recM.id = :memberId)
            ORDER BY r.createdAt DESC
            """)
    List<Referral> findAllForMemberWithDetails(@Param("memberId") UUID memberId);

    @Query("""
            SELECT r FROM Referral r
            JOIN FETCH r.chapter c
            JOIN FETCH c.region reg
            JOIN FETCH r.referringMember refM
            JOIN FETCH refM.user refU
            JOIN FETCH r.recipientMember recM
            JOIN FETCH recM.user recU
            JOIN FETCH recM.category recCat
            WHERE (
                (:direction = 'GIVEN' AND refM.id = :memberId)
                OR (:direction = 'RECEIVED' AND recM.id = :memberId)
                OR (:direction = 'ALL' AND (refM.id = :memberId OR recM.id = :memberId))
            )
            ORDER BY r.createdAt DESC
            """)
    List<Referral> findForMemberByDirection(
            @Param("memberId") UUID memberId,
            @Param("direction") String direction
    );
}
