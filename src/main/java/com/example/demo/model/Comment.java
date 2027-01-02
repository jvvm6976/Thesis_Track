package com.example.demo.model;

import jakarta.persistence.*;
import java.time.Instant;
import com.example.demo.exceptions.ApiError;
import com.fasterxml.jackson.databind.JsonNode;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "comments")
public class Comment extends EntityId {
    public enum Status { OPEN, RESOLVED }
    private Long documentId;
    @ManyToOne(fetch = FetchType.LAZY)
    private User author;
    private Long parentId;
    private String content;
    private String selectedText;
    @JdbcTypeCode(SqlTypes.JSON)
    private JsonNode anchorData;
    @Enumerated(EnumType.STRING)
    private Status status = Status.OPEN;
    private Long resolvedBy;
    private Instant resolvedAt;
    private Instant createdAt = Instant.now();

    protected Comment() {}

    public Comment(Long documentId, User author, Long parentId, String content, String selectedText, JsonNode anchorData) {
        this.documentId = documentId;
        this.author = author;
        this.parentId = parentId;
        this.content = content;
        this.selectedText = selectedText;
        this.anchorData = anchorData;
    }

    public Long documentId() { return documentId; }
    public User author() { return author; }
    public Long parentId() { return parentId; }
    public String content() { return content; }
    public String selectedText() { return selectedText; }
    public JsonNode anchorData() { return anchorData; }
    public Status status() { return status; }
    public Long resolvedBy() { return resolvedBy; }
    public Instant resolvedAt() { return resolvedAt; }
    public Instant createdAt() { return createdAt; }

    public void edit(Long actor, String value) {
        if (!author.id().equals(actor)) throw ApiError.forbidden();
        if (value.isBlank()) throw ApiError.invalid("Nội dung không được để trống.");
        content = value.strip();
    }

    public void setStatus(Long lecturerId, Status next) {
        if (parentId != null) throw ApiError.invalid("Hãy cập nhật trạng thái của nhận xét gốc.");
        if (status == next) return;
        status = next;
        resolvedBy = next == Status.RESOLVED ? lecturerId : null;
        resolvedAt = next == Status.RESOLVED ? Instant.now() : null;
    }
}
