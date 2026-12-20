package com.resume.server.Controller;

import com.resume.server.Service.S3Service;
import com.resume.server.Service.SecurityContextService;
import com.resume.server.entity.Users;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/s3")
public class S3Controller {
    private final S3Service s3Service;
    private SecurityContextService securityContextService;

    public S3Controller(S3Service s3Service) {
        this.s3Service = s3Service;
    }

    @GetMapping("/uploadUrl")
    public ResponseEntity<Map<String , String>> getUploadUrl(@RequestParam String filename , @RequestParam String contentType){
        Integer userId = getUserId();
        return ResponseEntity.status(HttpStatus.OK).body(s3Service.getUploadUrl(userId ,filename , contentType));
    }
    private Integer getUserId(){
        Integer userId = SecurityContextService.getUserid();
       if(userId == null){
           throw new IllegalStateException("user not authenticated");
       }
       return userId;
    }

}