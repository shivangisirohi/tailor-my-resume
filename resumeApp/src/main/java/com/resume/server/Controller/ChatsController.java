package com.resume.server.Controller;

import com.resume.server.Service.ChatService;
import com.resume.server.Service.ResumeAssistantService;
import com.resume.server.Service.SecurityContextService;
import com.resume.server.dto.ChatDtos.ChatDetail;
import com.resume.server.dto.ChatDtos.ChatListItem;
import com.resume.server.dto.ChatDtos.ChatRequest;
import com.resume.server.dto.ChatDtos.CreateChatRequest;
import com.resume.server.dto.ChatDtos.MessageView;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/** Chats of the signed-in user. Someone else's chat answers 404, the same as a missing one. */
@RestController
@RequestMapping("/chat")
public class ChatsController {

    private final ChatService chatService;
    private final ResumeAssistantService assistantService;

    public ChatsController(ChatService chatService, ResumeAssistantService assistantService) {
        this.chatService = chatService;
        this.assistantService = assistantService;
    }

    /** Sends a message to Gemini and returns its reply. Takes from a few seconds to a couple of minutes. */
    @PostMapping("/gemini")
    public MessageView geminiChat(@RequestBody ChatRequest request) {
        return assistantService.reply(getUserId(), request);
    }

    @GetMapping
    public List<ChatListItem> listChats() {
        return chatService.listChats(getUserId());
    }

    @PostMapping
    public ChatDetail createChat(@RequestBody CreateChatRequest request) {
        Integer userId = getUserId();
        return chatService.getChat(userId, chatService.createChat(userId, request.resumeId(), request.title()).getId());
    }

    @GetMapping("/{id}")
    public ChatDetail getChat(@PathVariable Integer id) {
        return chatService.getChat(getUserId(), id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteChat(@PathVariable Integer id) {
        chatService.deleteChat(getUserId(), id);
        return ResponseEntity.noContent().build();
    }

    /** Answers with the real status and reason; otherwise Spring Security turns them into an empty 403. */
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, String>> handle(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", String.valueOf(e.getReason())));
    }

    private Integer getUserId(){
        Integer userId = SecurityContextService.getUserid();
        if(userId == null){
            throw new IllegalStateException("User not authenticated");
        }
        return userId;
    }
}
