package com.resume.server.Service;

import com.resume.server.Repository.ChatMessageRepository;
import com.resume.server.Repository.ChatRepository;
import com.resume.server.Repository.ResumesRepository;
import com.resume.server.Repository.UserRepository;
import com.resume.server.dto.ChatDtos.ChatDetail;
import com.resume.server.dto.ChatDtos.ChatListItem;
import com.resume.server.dto.ChatDtos.MessageView;
import com.resume.server.entity.Chats;
import com.resume.server.entity.Resumes;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/** Creates, lists, opens and deletes chats. Every method only touches the given user's own data. */
@Service
public class ChatService {
    private static final int MAX_TITLE = 80;

    private final ChatRepository chatRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ResumesRepository resumesRepository;
    private final UserRepository userRepository;

    public ChatService(ChatRepository chatRepository, ChatMessageRepository chatMessageRepository,
                       ResumesRepository resumesRepository, UserRepository userRepository) {
        this.chatRepository = chatRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.resumesRepository = resumesRepository;
        this.userRepository = userRepository;
    }

    public List<ChatListItem> listChats(Integer userId) {
        return chatRepository.findListByUserId(userId);
    }

    public Chats createChat(Integer userId, Integer resumeId, String title) {
        Resumes resume = requirePdfResume(userId, resumeId);
        Chats chat = new Chats();
        chat.setResume(resume);
        chat.setUser(userRepository.getReferenceById(userId));
        chat.setChatName(cleanTitle(title, "New chat"));
        return chatRepository.save(chat);
    }

    public Chats requireChat(Integer userId, Integer chatId) {
        return chatRepository.findByIdAndUserId(chatId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Chat not found"));
    }

    public ChatDetail getChat(Integer userId, Integer chatId) {
        Chats chat = requireChat(userId, chatId);
        List<MessageView> messages = chatMessageRepository.findByChatIdOrderByIdAsc(chatId).stream()
                .map(MessageView::of).toList();
        return new ChatDetail(chat.getId(), chat.getChatName(),
                chat.getResume() == null ? null : chat.getResume().getId(),
                chat.getContextSummary(), chat.getCreatedAt(), chat.getUpdatedAt(), messages);
    }

    /** Deletes the conversation only; resumes it produced stay in the user's list. */
    @Transactional
    public void deleteChat(Integer userId, Integer chatId) {
        Chats chat = requireChat(userId, chatId);
        chatMessageRepository.deleteByChatId(chatId);
        chatRepository.delete(chat);
    }

    /** The AI reads the resume as a PDF, so Word files are refused with a message the user can act on. */
    public Resumes requirePdfResume(Integer userId, Integer resumeId) {
        if (resumeId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a base resume first.");
        }
        Resumes resume = resumesRepository.findByIdAndUserId(resumeId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume not found"));
        if (!String.valueOf(resume.getResumeUrl()).toLowerCase().endsWith(".pdf")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Only PDF resumes can be tailored. Export this one as a PDF and upload it again.");
        }
        return resume;
    }

    static String cleanTitle(String title, String fallback) {
        String clean = title == null ? "" : title.replaceAll("\\s+", " ").strip();
        if (clean.isEmpty()) return fallback;
        return clean.length() <= MAX_TITLE ? clean : clean.substring(0, MAX_TITLE - 1).strip() + "\u2026";
    }
}
