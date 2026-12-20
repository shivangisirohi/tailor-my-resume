package com.resume.server.Service;

import com.sun.net.httpserver.HttpServer;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;

import java.net.InetSocketAddress;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

class ResumePdfServiceTest {

    @Test
    void rendersLooseHtmlWithEntities() throws Exception {
        byte[] pdf = ResumePdfService.render(
                "<!DOCTYPE html><html><head><meta charset='UTF-8'><style>p { color: #333 }</style></head>"
                        + "<body><p>Asha&nbsp;Verma &amp; Co<br>Java<ul><li>Built APIs</ul></body></html>");
        try (var doc = Loader.loadPDF(pdf)) {
            String text = new PDFTextStripper().getText(doc).replace('\u00a0', ' ');
            assertTrue(text.contains("Asha Verma & Co"), text);
            assertTrue(text.contains("Built APIs"), text);
        }
    }

    @Test
    void neverLoadsExternalResources() throws Exception {
        AtomicInteger hits = new AtomicInteger();
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
        server.createContext("/", x -> { hits.incrementAndGet(); x.sendResponseHeaders(404, -1); x.close(); });
        server.start();
        try {
            String url = "http://localhost:" + server.getAddress().getPort();
            ResumePdfService.render("<html><head><link rel='stylesheet' href='" + url + "/a.css'>"
                    + "<style>@import url('" + url + "/b.css'); body { background: url('" + url + "/c.png') }</style></head>"
                    + "<body><img src='" + url + "/d.png'>Hi</body></html>");
            assertEquals(0, hits.get());
        } finally {
            server.stop(0);
        }
    }

    @Test
    void cleansFileNamesAndCodeFences() {
        assertEquals("Asha Verma - Java", ResumePdfService.safeName("../Asha: Verma - Java.pdf"));
        assertEquals("Tailored resume", ResumePdfService.safeName(" / "));
        assertEquals("<p>x</p>", ChatTools.stripCodeFence("```html\n<p>x</p>\n```"));
    }
}
