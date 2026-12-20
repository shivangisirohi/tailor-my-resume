package com.resume.server.dto;

import com.resume.server.Enum.MessageSource;
import com.resume.server.entity.ChatsMessages;

import java.time.Instant;
import java.util.List;

/** What the chat API sends and receives. Entities never leave the server, so no user data leaks. */
public final class ChatDtos {

    private ChatDtos() {
    }

    /** POST /chat/gemini. chatId 0 (or missing) starts a new chat; resumeId is then required. */
    public record ChatRequest(Integer resumeId, String userMessage, Integer chatId) {}

    /** POST /chat: creates an empty chat. title is optional and shown until the AI picks a better one. */
    public record CreateChatRequest(Integer resumeId, String title) {}

    /** One row of the chat list. resumeId is null when the base resume was deleted. */
    public record ChatListItem(Integer id, String chatName, Integer resumeId, Instant createdAt, Instant updatedAt) {}

    /** generatedResumeId is set when this reply saved a tailored resume. */
    public record MessageView(Integer id, Integer chatId, MessageSource messageSource, String message,
                              Integer generatedResumeId, Instant createdAt) {
        public static MessageView of(ChatsMessages m) {
            return new MessageView(m.getId(), m.getChat().getId(), m.getMessageSource(), m.getMessage(),
                    m.getGeneratedResumeId(), m.getCreatedAt());
        }
    }

    public record ChatDetail(Integer id, String chatName, Integer resumeId, String contextSummary,
                             Instant createdAt, Instant updatedAt, List<MessageView> messages) {}

    /** What the AI remembers about another chat of the same user. */
    public record ChatMemory(String chatName, String contextSummary) {}
}
