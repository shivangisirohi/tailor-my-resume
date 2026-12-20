package com.resume.server.Service;

import com.resume.server.Repository.ChatMessageRepository;
import com.resume.server.entity.Chats;
import com.resume.server.entity.ChatsMessages;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChatMessageService {
    private final ChatMessageRepository chatMessageRepository;

    public ChatMessageService(ChatMessageRepository chatMessageRepository) {
        this.chatMessageRepository = chatMessageRepository;
    }
    public ChatsMessages saveUserMessage (Chats chats ,String userMessage){
        return chatMessageRepository.save(ChatsMessages.getUserMessage(chats , userMessage));
    }

    public ChatsMessages saveAIMessage(Chats chats , String aiMessage, Integer generatedResumeId) {
        ChatsMessages message = ChatsMessages.getAiMessage(chats, aiMessage);
        message.setGeneratedResumeId(generatedResumeId);
        return chatMessageRepository.save(message);
    }

    /** The newest messages of a chat, oldest first. */
    public List<ChatsMessages> recentMessages(Integer chatId, int count) {
        return chatMessageRepository.findByChatIdOrderByIdDesc(chatId, Limit.of(count)).reversed();
    }

    public void delete(ChatsMessages message) {
        chatMessageRepository.delete(message);
    }
}
