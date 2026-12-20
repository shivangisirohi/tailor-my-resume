package com.resume.server.Repository;

import com.resume.server.entity.ChatsMessages;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatsMessages , Integer> {
    List<ChatsMessages> findByChatIdOrderByIdAsc(Integer chatId);
    List<ChatsMessages> findByChatIdOrderByIdDesc(Integer chatId, Limit limit);
    void deleteByChatId(Integer chatId);
}
