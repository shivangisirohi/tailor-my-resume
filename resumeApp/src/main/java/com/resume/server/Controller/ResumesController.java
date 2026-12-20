package com.resume.server.Controller;

import com.resume.server.Repository.ChatRepository;
import com.resume.server.Repository.ResumesRepository;
import com.resume.server.Repository.UserRepository;
import com.resume.server.Service.S3Service;
import com.resume.server.Service.SecurityContextService;
import com.resume.server.entity.Resumes;
import com.resume.server.entity.Users;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;


@RestController
@RequestMapping("/api/resumes")
public class ResumesController {

    private final ResumesRepository resumesRepository;
    private final UserRepository usersRepository;
    private final S3Service s3Service;
    private final ChatRepository chatRepository;


    public ResumesController(ResumesRepository resumesRepository, UserRepository usersRepository, S3Service s3Service, ChatRepository chatRepository) {
        this.resumesRepository = resumesRepository;
        this.usersRepository = usersRepository;
        this.s3Service = s3Service;
        this.chatRepository = chatRepository;
    }

    /**
     * Short-lived link to open (or, with download=true, download) one of the
     * signed-in user's resumes. Someone else's resume answers 404.
     */
    @GetMapping("/{id}/view-url")
    public ResponseEntity<Map<String, Object>> getViewUrl(
            @PathVariable Integer id,
            @RequestParam(defaultValue = "false") boolean download) {
        return resumesRepository.findByIdAndUserId(id, getUserId())
                .map(resume -> ResponseEntity.ok(Map.<String, Object>of(
                        "url", s3Service.getViewUrl(resume.getResumeUrl(), download),
                        "fileName", S3Service.displayName(resume.getResumeUrl()),
                        "expiresInSeconds", S3Service.VIEW_URL_TTL.toSeconds())))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
    @GetMapping("")
    public ResponseEntity<Page<Resumes>> getAllResumesOfUser(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(
                resumesRepository.findByUserId(getUserId(), pageable));

    }
    private Integer getUserId(){
      Integer userId = SecurityContextService.getUserid();
      if(userId == null){
          throw new IllegalStateException("User not authenticated");
      }
      return userId;
    }
    // Delete Resume: only the owner may delete it. Someone else's resume answers
    // 404, the same as a missing one, so ids of other users' resumes are not revealed.
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResume(@PathVariable Integer id) {

        if (!resumesRepository.existsByIdAndUserId(id, getUserId())) {
            return ResponseEntity.notFound().build();
        }
        chatRepository.detachResume(id); // chats built on this resume stay readable
        resumesRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
    @PostMapping("/")
    public ResponseEntity<Resumes> saveResumes(@RequestBody Resumes resume){
        System.out.println("inside post mapping");
        Integer userId = SecurityContextService.getUserid();
        Users user = usersRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        resume.setUser(user);
        Resumes savedResume = resumesRepository.save(resume);
        return ResponseEntity.status(HttpStatus.OK).body(savedResume);
    }


}
