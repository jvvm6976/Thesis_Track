package com.example.demo.model;

import jakarta.persistence.*;
import com.example.demo.exceptions.ApiError;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "tasks")
public class Task extends EntityId {
    public enum Status { IN_PROGRESS, PENDING, COMPLETED }
    private Long topicId;
    private String name;
    private String description;
    private BigDecimal weight;
    private LocalDate deadline;
    @Enumerated(EnumType.STRING)
    private Status status = Status.IN_PROGRESS;
    private Long submittedDocumentId;
    private int sortOrder;

    protected Task() {}

    public Task(Long topicId, int sortOrder) {
        this.topicId = topicId;
        this.sortOrder = sortOrder;
    }

    public Long topicId() { return topicId; }
    public String name() { return name; }
    public String description() { return description; }
    public BigDecimal weight() { return weight; }
    public LocalDate deadline() { return deadline; }
    public Status status() { return status; }
    public Long submittedDocumentId() { return submittedDocumentId; }
    public int sortOrder() { return sortOrder; }

    public void edit(String name, String description, BigDecimal weight, LocalDate deadline) {
        requireEditable();
        this.name = name.strip();
        this.description = description == null ? "" : description.strip();
        this.weight = weight;
        this.deadline = deadline;
    }

    public void requireEditable() {
        if (status != Status.IN_PROGRESS) {
            throw ApiError.conflict("Chỉ có thể thay đổi công việc đang làm.");
        }
    }

    public void submit(Long documentId) {
        requireEditable();
        submittedDocumentId = documentId;
        status = Status.PENDING;
    }

    public void review(Long documentId, Review.Decision decision) {
        if (status != Status.PENDING || !documentId.equals(submittedDocumentId)) {
            throw ApiError.conflict("Phiên bản này không chờ duyệt.");
        }
        if (decision == Review.Decision.APPROVED) {
            status = Status.COMPLETED;
        } else {
            status = Status.IN_PROGRESS;
            submittedDocumentId = null;
        }
    }
}
