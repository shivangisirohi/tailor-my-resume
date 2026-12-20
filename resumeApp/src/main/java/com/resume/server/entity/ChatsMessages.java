package com.resume.server.entity;

import com.resume.server.Enum.MessageSource;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name="chatsMessages")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class ChatsMessages {
    //chatsMessages -> id, chatId, messageSource[USER/AI], message, timestamp
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id ;
    @Enumerated(EnumType.STRING)
    private MessageSource messageSource;
    // AI replies are full HTML pages, far longer than the default varchar(255).
    @Column(columnDefinition = "text")
    private String message;
    // The tailored resume this reply saved, if any. A plain id, so deleting the resume keeps the chat.
    private Integer generatedResumeId;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chat_id")
    private Chats chat;
    @CreationTimestamp
    private Instant createdAt;
    @UpdateTimestamp
    private Instant updatedAt;

    public static ChatsMessages getUserMessage(Chats chat , String message){
        ChatsMessages chatsMessages = new ChatsMessages();
        chatsMessages.setMessageSource(MessageSource.USER);
        chatsMessages.setMessage(message);
        chatsMessages.setChat(chat);
        return chatsMessages;
    }
    public static ChatsMessages getAiMessage(Chats chat , String message){
        ChatsMessages chatsMessages = new ChatsMessages();
        chatsMessages.setMessageSource(MessageSource.AI);
        chatsMessages.setMessage(message);
        chatsMessages.setChat(chat);
        return chatsMessages;
    }
}
