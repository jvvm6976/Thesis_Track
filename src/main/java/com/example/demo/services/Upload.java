package com.example.demo.services;

import com.example.demo.exceptions.ApiError;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.zip.*;
import org.springframework.web.multipart.MultipartFile;

record Upload(String name, String mime, byte[] bytes) {
    static final String DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    static final String PDF = "application/pdf";
    private static final int LIMIT = 30 * 1024 * 1024;

    static Upload read(MultipartFile file) {
        if (file.isEmpty() || file.getSize() > LIMIT) throw ApiError.invalid("Tệp rỗng hoặc vượt quá 30 MB.");
        try {
            return validate(file.getOriginalFilename(), file.getContentType(), file.getBytes());
        } catch (IOException e) {
            throw ApiError.invalid("Không thể đọc tệp tải lên.");
        }
    }

    static Upload validate(String name, String mime, byte[] data) {
        if (name == null || name.length() > 255 || name.matches("(?s).*[\\p{Cntrl}/\\\\:].*")) {
            throw ApiError.invalid("Tên tệp không hợp lệ.");
        }
        String lower = name.toLowerCase(Locale.ROOT);
        boolean pdf = lower.endsWith(".pdf");
        String expected = pdf ? PDF : DOCX;
        if (mime != null && !mime.equalsIgnoreCase(expected) && !mime.equalsIgnoreCase("application/octet-stream")) {
            throw ApiError.invalid("Loại tệp không khớp với phần mở rộng.");
        }
        if (data.length == 0 || data.length > LIMIT ||
            !(pdf ? isPdf(data) : lower.endsWith(".docx") && isDocx(data))) {
            throw ApiError.invalid("Chỉ chấp nhận tài liệu PDF hoặc DOCX hợp lệ.");
        }
        return new Upload(name, expected, data);
    }

    private static boolean isPdf(byte[] data) {
        int tail = Math.min(data.length, 2048);
        return data.length >= 8 && new String(data, 0, 5, StandardCharsets.US_ASCII).equals("%PDF-")
            && new String(data, data.length - tail, tail, StandardCharsets.US_ASCII).contains("%%EOF");
    }

    private static boolean isDocx(byte[] data) {
        boolean types = false, document = false;
        int entries = 0, total = 0;
        byte[] buffer = new byte[8192];
        try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(data))) {
            ZipEntry entry;
            while ((entry = zip.getNextEntry()) != null) {
                if (++entries > 10000 || entry.getName().contains("..") || entry.getName().endsWith("vbaProject.bin")) {
                    return false;
                }
                int size = 0, read;
                while ((read = zip.read(buffer)) != -1) {
                    size += read;
                    total += read;
                    if (total > 120 * 1024 * 1024) return false;
                }
                if (size > 0 && "[Content_Types].xml".equals(entry.getName())) types = true;
                if (size > 0 && "word/document.xml".equals(entry.getName())) document = true;
            }
            return types && document;
        } catch (IOException | IllegalArgumentException e) {
            return false;
        }
    }
}
