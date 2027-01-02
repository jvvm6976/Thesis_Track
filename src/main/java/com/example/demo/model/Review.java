package com.example.demo.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "reviews")
public class Review extends EntityId {
    public enum Decision { APPROVED, CHANGES_REQUESTED }
    private Long taskId;
    private Long documentId;
    private Long lecturerId;
    @Enumerated(EnumType.STRING)
    private Decision decision;
    private String content;
    private Instant createdAt = Instant.now();

    protected Review() {}

    public Review(Long taskId, Long documentId, Long lecturerId, Decision decision, String content) {
        this.taskId = taskId;
        this.documentId = documentId;
        this.lecturerId = lecturerId;
        this.decision = decision;
        this.content = content;
    }

    public Long taskId() { return taskId; }
    public Long documentId() { return documentId; }
    public Long lecturerId() { return lecturerId; }
    public Decision decision() { return decision; }
    public String content() { return content; }
    public Instant createdAt() { return createdAt; }

}
