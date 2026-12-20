package com.resume.server.Service;

import com.resume.server.entity.Resumes;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;

/**
 * The tools Gemini can call during one reply. A new object is made for every message and
 * already knows the user, so the model can never save into another account.
 *
 * Both tools are returnDirect: Gemini hands over the resume, its memory and its reply in one request.
 * Sending the tool results back for a second request would double the waiting time and the quota used.
 */
public class ChatTools {
    private static final Logger log = LoggerFactory.getLogger(ChatTools.class);

    private final ResumePdfService pdfService;
    private final Integer userId;

    private Integer savedResumeId;
    private String savedHtml;
    private String title;
    private String summary;
    private String reply;
    private boolean saveFailed;

    ChatTools(ResumePdfService pdfService, Integer userId) {
        this.pdfService = pdfService;
        this.userId = userId;
    }

    @Tool(returnDirect = true, description = "Converts a complete HTML resume to PDF and saves it to the user's resumes. "
            + "Call it once, with the final version, whenever the user wants a resume created or changed.")
    public String saveResume(
            @ToolParam(description = "The full HTML document of the resume, with its CSS in a <style> tag") String htmlContent,
            @ToolParam(description = "Short file name without extension, e.g. 'Asha Verma - Java Developer'") String fileName) {
        if (savedResumeId != null) {
            return "A resume was already saved for this message. Do not save again.";
        }
        if (htmlContent == null || htmlContent.isBlank()) {
            saveFailed = true;
            return "Error: htmlContent is empty. Send the full HTML document.";
        }
        try {
            String html = stripCodeFence(htmlContent);
            Resumes saved = pdfService.save(userId, fileName, html);
            savedResumeId = saved.getId();
            savedHtml = html;
            saveFailed = false;
            return "Resume saved.";
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            saveFailed = true;
            return "Error: the resume was not saved.";
        } catch (Exception e) {
            log.warn("saveResume failed", e);
            saveFailed = true;
            return "Error: the resume was not saved.";
        }
    }

    @Tool(returnDirect = true, description = "Sends your reply to the user and saves your memory of this chat, replacing the previous one. Call it once for every user message. "
            + "Older messages are not shown to you again, so anything you leave out is forgotten.")
    public String saveContext(
            @ToolParam(description = "Title for this chat, 3 to 6 words, e.g. 'Java developer at Acme'") String chatTitle,
            @ToolParam(description = "The complete updated summary: the old one merged with what is new in this message") String contextSummary,
            @ToolParam(description = "The plain-text message shown to the user in the chat") String reply) {
        this.reply = reply;
        if (contextSummary == null || contextSummary.isBlank()) {
            return "Error: contextSummary is empty.";
        }
        title = chatTitle;
        summary = contextSummary.strip();
        return "Context saved.";
    }

    static String stripCodeFence(String text) {
        return text.strip().replaceFirst("^```[a-zA-Z]*\\s*", "").replaceFirst("\\s*```$", "");
    }

    Integer savedResumeId() { return savedResumeId; }
    String savedHtml() { return savedHtml; }
    String title() { return title; }
    String summary() { return summary; }
    String reply() { return reply; }
    boolean saveFailed() { return saveFailed; }
}
