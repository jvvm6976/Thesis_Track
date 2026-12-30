package com.example.demo.services;

import com.example.demo.model.*;
import com.example.demo.repositories.*;
import java.io.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "demo.password")
class DemoData implements ApplicationRunner {
    private final UserRepository users;
    private final TopicRepository topics;
    private final TaskRepository tasks;
    private final DocumentService documents;
    private final ReviewRepository reviews;
    private final PasswordEncoder passwords;
    private final String password;

    DemoData(UserRepository users, TopicRepository topics, TaskRepository tasks, DocumentService documents,
             ReviewRepository reviews, PasswordEncoder passwords, @Value("${DEMO_PASSWORD}") String password) {
        this.users = users;
        this.topics = topics;
        this.tasks = tasks;
        this.documents = documents;
        this.reviews = reviews;
        this.passwords = passwords;
        this.password = password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (users.count() != 0 || password.isBlank()) return;
        User student = user("Nguyễn Minh Anh", "sv", User.Role.STUDENT);
        User second = user("Trần Gia Huy", "sv2", User.Role.STUDENT);
        User lecturer = user("Nguyễn Hoàng Nam", "gv", User.Role.LECTURER);
        Topic topic = topics.save(new Topic("Xây dựng hệ thống gợi ý học phần dựa trên học máy", List.of(student), lecturer));
        topics.save(new Topic("Phân tích chất lượng không khí đô thị từ dữ liệu cảm biến", List.of(second), lecturer));

        var plan = new ArrayList<Task>();
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        plan.add(task(topic, 1, "Xây dựng đề cương nghiên cứu", "Xác định mục tiêu, phạm vi và phương pháp nghiên cứu.", 15, today.minusDays(21)));
        plan.add(task(topic, 2, "Tổng quan tài liệu và cơ sở lý thuyết", "So sánh các phương pháp gợi ý học phần và chọn hướng tiếp cận.", 20, today.minusDays(7)));
        plan.add(task(topic, 3, "Thu thập và xử lý dữ liệu", "Chuẩn hóa thông tin học phần và ẩn danh lịch sử đăng ký.", 15, today.plusDays(2)));
        plan.add(task(topic, 4, "Xây dựng mô hình gợi ý", "Huấn luyện mô hình và tích hợp bộ lọc điều kiện tiên quyết.", 25, today.plusDays(14)));
        plan.add(task(topic, 5, "Thực nghiệm và đánh giá", "Đánh giá độ chính xác và khả năng bao phủ của mô hình.", 15, today.plusDays(28)));
        plan.add(task(topic, 6, "Hoàn thiện báo cáo khóa luận", "Rà soát kết quả, trích dẫn và chuẩn bị bảo vệ.", 10, today.plusDays(35)));
        for (Task task : plan.subList(0, 3)) {
            String name = task.name() + ".docx";
            var upload = Upload.validate(name, Upload.DOCX, word(topic.name(), task.name(), task.description()));
            Document doc = documents.store(student.id(), task, upload);
            task.submit(doc.id());
            if (task.sortOrder() < 3) {
                task.review(doc.id(), Review.Decision.APPROVED);
                reviews.save(new Review(task.id(), doc.id(), lecturer.id(), Review.Decision.APPROVED,
                    "Nội dung đáp ứng yêu cầu của đề cương."));
            }
        }
    }

    private User user(String name, String login, User.Role role) {
        return users.save(new User(name, login + "@thesis.local", passwords.encode(password), role));
    }

    private Task task(Topic topic, int order, String name, String description, int weight, LocalDate deadline) {
        Task task = new Task(topic.id(), order);
        task.edit(name, description, BigDecimal.valueOf(weight), deadline);
        return tasks.save(task);
    }

    static byte[] word(String topic, String title, String summary) {
        var bytes = new ByteArrayOutputStream();
        try (var zip = new ZipOutputStream(bytes)) {
            entry(zip, "[Content_Types].xml", """
                <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
                  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
                  <Default Extension="xml" ContentType="application/xml"/>
                  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
                </Types>
                """);
            entry(zip, "_rels/.rels", """
                <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
                  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
                </Relationships>
                """);
            entry(zip, "word/document.xml", """
                <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
                  <w:body>
                    <w:p><w:r><w:rPr><w:color w:val="506787"/></w:rPr><w:t>%s</w:t></w:r></w:p>
                    <w:p><w:r><w:rPr><w:b/><w:sz w:val="36"/></w:rPr><w:t>%s</w:t></w:r></w:p>
                    <w:p><w:r><w:t>%s</w:t></w:r></w:p>
                    <w:p><w:r><w:rPr><w:b/></w:rPr><w:t>1. Bối cảnh</w:t></w:r></w:p>
                    <w:p><w:r><w:t>Sinh viên cần cân đối sở thích, điều kiện tiên quyết và lịch học khi lựa chọn học phần. Nghiên cứu sử dụng lịch sử đăng ký để tìm những học phần phù hợp với từng sinh viên.</w:t></w:r></w:p>
                    <w:p><w:r><w:rPr><w:b/></w:rPr><w:t>2. Phương pháp</w:t></w:r></w:p>
                    <w:p><w:r><w:t>Mỗi bản ghi gồm mã sinh viên đã ẩn danh, mã học phần và học kỳ. Sau khi loại bỏ các bản ghi trùng, dữ liệu được chia theo thời gian để đánh giá khả năng gợi ý cho học kỳ kế tiếp.</w:t></w:r></w:p>
                    <w:p><w:r><w:t>Danh sách ứng viên chỉ bao gồm các học phần mà sinh viên đã đáp ứng điều kiện tiên quyết. Mô hình xếp hạng ứng viên theo mức độ tương đồng với các học phần sinh viên đã hoàn tất.</w:t></w:r></w:p>
                    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:left="1440" w:right="1440" w:bottom="1440"/></w:sectPr>
                  </w:body>
                </w:document>
                """.formatted(topic, title, summary));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return bytes.toByteArray();
    }

    private static void entry(ZipOutputStream zip, String name, String xml) throws IOException {
        zip.putNextEntry(new ZipEntry(name));
        zip.write(xml.getBytes(StandardCharsets.UTF_8));
        zip.closeEntry();
    }
}
