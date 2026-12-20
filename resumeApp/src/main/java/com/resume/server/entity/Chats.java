package com.resume.server.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Table(name="chats")
@Getter
@Setter
public class Chats {
    //chat -> id, name,  job description, resumeId
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "users_id")
    private Users user;

    private String chatName;
    private String jobDescription;

    // The AI's memory of this chat. It rewrites this every turn through the saveContext tool.
    @Column(columnDefinition = "text")
    private String contextSummary;
    // HTML of the newest tailored resume, so "make the heading blue" edits that version.
    @Column(columnDefinition = "text")
    private String latestResumeHtml;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    private Resumes resume;
    @CreationTimestamp
    private Instant createdAt;
    @UpdateTimestamp
    private Instant updatedAt;

}
