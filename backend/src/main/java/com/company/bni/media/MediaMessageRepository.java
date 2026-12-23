package com.company.bni.media;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface MediaMessageRepository extends JpaRepository<MediaMessage, UUID> {

    @Query("""
            SELECT m FROM MediaMessage m
            WHERE (m.senderUserId = :u1 AND m.recipientUserId = :u2)
               OR (m.senderUserId = :u2 AND m.recipientUserId = :u1)
            ORDER BY m.createdAt ASC
            """)
    List<MediaMessage> findConversation(@Param("u1") UUID u1, @Param("u2") UUID u2);

    long countBySenderUserIdAndRecipientUserIdAndReadAtIsNull(UUID senderUserId, UUID recipientUserId);
}
