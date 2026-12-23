package com.company.bni.testimonial;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface TestimonialRepository extends JpaRepository<Testimonial, UUID> {

    @Query("""
            SELECT t FROM Testimonial t
            JOIN FETCH t.submittedByMember sm
            JOIN FETCH sm.user su
            JOIN FETCH t.forMember fm
            JOIN FETCH fm.user fu
            WHERE (:status IS NULL OR t.approvalStatus = :status)
            ORDER BY t.createdAt DESC
            """)
    List<Testimonial> findAllWithDetails(@Param("status") ApprovalStatus status);
}
