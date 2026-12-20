package com.resume.server.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Paths;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@Service
public class S3Service {
    @Value("${aws.s3.bucket-name}")
    private String bucketName;
    private final S3Presigner s3Presigner;

    public S3Service(S3Presigner s3Presigner) {
        this.s3Presigner = s3Presigner;
    }
    public Map<String , String>  getUploadUrl(Integer userId ,String fileName , String contentType){
        String safeFile = Paths.get(fileName).getFileName().toString();// file name
        // to generate the presigned url -> path where to upload + file's content type
        String objectKey = "users/" + userId + "/" + UUID.randomUUID() + "-" + safeFile; // path of file in s3


        PutObjectPresignRequest request = PutObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(10))
                .putObjectRequest(PutObjectRequest.builder()
                        .bucket(bucketName)
                        .key(objectKey)
                        .contentType(contentType)
                        .build())
                .build();

        String url = s3Presigner.presignPutObject(request).url().toString();
        return Map.of("uploadUrl", url, "objectKey", objectKey);
    }

    /** How long a view/download link stays valid. */
    public static final Duration VIEW_URL_TTL = Duration.ofMinutes(10);

    /**
     * Pre-signed GET link for an object. "inline" lets the browser show it (PDF viewer);
     * "attachment" makes it download. The file name shown to the user drops the
     * "users/{id}/{uuid}-" prefix added at upload time.
     */
    public String getViewUrl(String objectKey, boolean download) {
        String fileName = displayName(objectKey);
        String encoded = URLEncoder.encode(fileName, StandardCharsets.UTF_8).replace("+", "%20");
        String asciiName = fileName.replaceAll("[^A-Za-z0-9._ -]", "_");
        String disposition = (download ? "attachment" : "inline")
                + "; filename=\"" + asciiName + "\"; filename*=UTF-8''" + encoded;

        GetObjectPresignRequest request = GetObjectPresignRequest.builder()
                .signatureDuration(VIEW_URL_TTL)
                .getObjectRequest(GetObjectRequest.builder()
                        .bucket(bucketName)
                        .key(objectKey)
                        .responseContentDisposition(disposition)
                        .build())
                .build();
        return s3Presigner.presignGetObject(request).url().toString();
    }

    public static String displayName(String objectKey) {
        String last = Paths.get(objectKey).getFileName().toString();
        String name = last.replaceFirst("^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}-", "");
        return name.isBlank() ? "resume" : name;
    }
}
