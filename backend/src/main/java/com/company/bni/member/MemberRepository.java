package com.company.bni.member;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MemberRepository extends JpaRepository<Member, UUID> {

    Optional<Member> findByUserId(UUID userId);

    long countByChapterIdAndStatus(UUID chapterId, MemberStatus status);

    boolean existsByChapterIdAndCategoryIdAndStatus(UUID chapterId, UUID categoryId, MemberStatus status);

    boolean existsByChapterIdAndCategoryIdAndStatusAndIdNot(UUID chapterId, UUID categoryId, MemberStatus status, UUID id);

    boolean existsByMembershipCodeIgnoreCase(String membershipCode);

    @Query("""
            SELECT m FROM Member m
            JOIN FETCH m.user u
            JOIN FETCH m.chapter c
            JOIN FETCH c.region r
            JOIN FETCH m.category cat
            WHERE (:chapterIds IS NULL OR c.id IN :chapterIds)
              AND (:categoryId IS NULL OR cat.id = :categoryId)
              AND (:status IS NULL OR m.status = :status)
              AND (:search IS NULL OR LOWER(u.fullName) LIKE CONCAT('%', LOWER(CAST(:search AS string)), '%')
                   OR LOWER(m.businessName) LIKE CONCAT('%', LOWER(CAST(:search AS string)), '%')
                   OR LOWER(cat.name) LIKE CONCAT('%', LOWER(CAST(:search AS string)), '%'))
            ORDER BY u.fullName ASC
            """)
    List<Member> searchMembers(
            @Param("chapterIds") List<UUID> chapterIds,
            @Param("categoryId") UUID categoryId,
            @Param("status") MemberStatus status,
            @Param("search") String search
    );

    @Query("""
            SELECT m FROM Member m
            JOIN FETCH m.user u
            JOIN FETCH m.chapter c
            JOIN FETCH c.region r
            JOIN FETCH m.category cat
            WHERE (:categoryId IS NULL OR cat.id = :categoryId)
              AND (:status IS NULL OR m.status = :status)
              AND (:search IS NULL OR LOWER(u.fullName) LIKE CONCAT('%', LOWER(CAST(:search AS string)), '%')
                   OR LOWER(m.businessName) LIKE CONCAT('%', LOWER(CAST(:search AS string)), '%')
                   OR LOWER(cat.name) LIKE CONCAT('%', LOWER(CAST(:search AS string)), '%'))
            ORDER BY u.fullName ASC
            """)
    List<Member> searchAllMembers(
            @Param("categoryId") UUID categoryId,
            @Param("status") MemberStatus status,
            @Param("search") String search
    );

    @Query("""
            SELECT m FROM Member m
            JOIN FETCH m.user u
            JOIN FETCH m.chapter c
            JOIN FETCH c.region r
            JOIN FETCH m.category cat
            WHERE m.status = :status
            ORDER BY u.fullName ASC
            """)
    List<Member> findAllByStatusWithDetails(@Param("status") MemberStatus status);

    @Query("""
            SELECT m FROM Member m
            JOIN FETCH m.user u
            JOIN FETCH m.chapter c
            JOIN FETCH c.region r
            JOIN FETCH m.category cat
            WHERE c.id IN :chapterIds
              AND m.status = :status
            ORDER BY u.fullName ASC
            """)
    List<Member> findByChapterIdsAndStatusWithDetails(
            @Param("chapterIds") List<UUID> chapterIds,
            @Param("status") MemberStatus status
    );

    @Query("""
            SELECT m FROM Member m
            JOIN FETCH m.user u
            JOIN FETCH m.chapter c
            JOIN FETCH c.region r
            JOIN FETCH m.category cat
            ORDER BY u.fullName ASC
            """)
    List<Member> findAllWithDetails();

    @Query("""
            SELECT m FROM Member m
            JOIN FETCH m.user u
            JOIN FETCH m.chapter c
            JOIN FETCH c.region r
            JOIN FETCH m.category cat
            WHERE c.id IN :chapterIds
            ORDER BY u.fullName ASC
            """)
    List<Member> findByChapterIdsWithDetails(@Param("chapterIds") List<UUID> chapterIds);
}
