package com.resume.server.Repository;

import com.resume.server.dto.ChatDtos.ChatListItem;
import com.resume.server.dto.ChatDtos.ChatMemory;
import com.resume.server.entity.Chats;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatRepository extends JpaRepository< Chats, Integer> {
    Optional<Chats> findByIdAndUserId(Integer id, Integer userId);

    @Query("""
            select new com.resume.server.dto.ChatDtos$ChatListItem(c.id, c.chatName, r.id, c.createdAt, c.updatedAt)
            from Chats c left join c.resume r where c.user.id = :userId order by c.updatedAt desc""")
    List<ChatListItem> findListByUserId(Integer userId);

    /** Summaries of the user's other chats, newest first, so "like last time" can be understood. */
    @Query("""
            select new com.resume.server.dto.ChatDtos$ChatMemory(c.chatName, c.contextSummary)
            from Chats c where c.user.id = :userId and c.id <> :chatId and c.contextSummary is not null
            order by c.updatedAt desc""")
    List<ChatMemory> findOtherMemories(Integer userId, Integer chatId, Limit limit);

    /** Keeps the conversation when its base resume is deleted. */
    @Modifying
    @Transactional
    @Query("update Chats c set c.resume = null where c.resume.id = :resumeId")
    void detachResume(Integer resumeId);
}
