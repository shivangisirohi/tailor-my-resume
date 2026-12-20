package com.resume.server.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.resume.server.Enum.ResumeType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Generated;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.springframework.scheduling.support.SimpleTriggerContext;

import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Table(name="resumes")
public class Resumes {
   // > resumes -> id, userId, resumeURL, type [ORIGINAL/AI GEN]
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;
  // The owner is set from the token on the server. Never read it from a request
  // or write it into a response (it would leak the user row and the lazy proxy).
  @JsonIgnore
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id")
  private Users user;
  private String resumeUrl;
  @Enumerated(EnumType.STRING)
  private ResumeType resumeType;
    @CreationTimestamp
    private Instant createdAt;
    @UpdateTimestamp
    private Instant updatedAt;

}
