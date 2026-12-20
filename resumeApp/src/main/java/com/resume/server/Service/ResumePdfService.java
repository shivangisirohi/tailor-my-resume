package com.resume.server.Service;

import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import com.resume.server.Enum.ResumeType;
import com.resume.server.Repository.ResumesRepository;
import com.resume.server.Repository.UserRepository;
import com.resume.server.entity.Resumes;
import org.jsoup.Jsoup;
import org.jsoup.helper.W3CDom;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

/** Turns resume HTML into a PDF, stores it in S3 and adds it to the user's resumes. */
@Service
public class ResumePdfService {
    private static final String PDF = "application/pdf";

    private final S3Service s3Service;
    private final ResumesRepository resumesRepository;
    private final UserRepository userRepository;
    private final HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public ResumePdfService(S3Service s3Service, ResumesRepository resumesRepository, UserRepository userRepository) {
        this.s3Service = s3Service;
        this.resumesRepository = resumesRepository;
        this.userRepository = userRepository;
    }

    public static byte[] render(String html) throws IOException {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            // The HTML is written by the AI: never let it read local files or call other servers.
            builder.useUriResolver((baseUri, uri) -> uri != null && uri.startsWith("data:") ? uri : null);
            builder.withW3cDocument(new W3CDom().fromJsoup(Jsoup.parse(html)), null);
            builder.toStream(out);
            builder.run();
            return out.toByteArray();
        }
    }

    /** The database row is only created once S3 has accepted the file. */
    public Resumes save(Integer userId, String fileName, String html) throws IOException, InterruptedException {
        byte[] pdf = render(html);
        Map<String, String> upload = s3Service.getUploadUrl(userId, safeName(fileName) + ".pdf", PDF);
        HttpRequest request = HttpRequest.newBuilder(URI.create(upload.get("uploadUrl")))
                .timeout(Duration.ofSeconds(60))
                .header("Content-Type", PDF)
                .PUT(HttpRequest.BodyPublishers.ofByteArray(pdf))
                .build();
        int status = httpClient.send(request, HttpResponse.BodyHandlers.discarding()).statusCode();
        if (status / 100 != 2) {
            throw new IOException("S3 rejected the upload with status " + status);
        }
        Resumes resume = new Resumes();
        resume.setResumeType(ResumeType.AI_GENERATED);
        resume.setUser(userRepository.getReferenceById(userId));
        resume.setResumeUrl(upload.get("objectKey"));
        return resumesRepository.save(resume);
    }

    static String safeName(String name) {
        String safe = name == null ? "" : name.replaceFirst("(?i)\\.pdf$", "")
                .replaceAll("[^\\p{L}\\p{N} _-]", " ").replaceAll("\\s+", " ").strip();
        if (safe.length() > 60) safe = safe.substring(0, 60).strip();
        return safe.isEmpty() ? "Tailored resume" : safe;
    }
}
