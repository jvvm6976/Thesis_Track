package com.example.demo.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "documents")
public class Document extends EntityId {

    private Long taskId;
    private String originalName;
    private String objectKey;
    private String mimeType;
    private long sizeBytes;
    private int version;
    private Long uploadedBy;
    private Instant createdAt = Instant.now();

    protected Document() {}

    public Document(Long taskId, String originalName, String objectKey, String mimeType, long sizeBytes, int version, Long uploadedBy) {
        this.taskId = taskId;
        this.originalName = originalName;
        this.objectKey = objectKey;
        this.mimeType = mimeType;
        this.sizeBytes = sizeBytes;
        this.version = version;
        this.uploadedBy = uploadedBy;
    }

    public Long taskId() { return taskId; }
    public String originalName() { return originalName; }
    public String objectKey() { return objectKey; }
    public String mimeType() { return mimeType; }
    public long sizeBytes() { return sizeBytes; }
    public int version() { return version; }
    public Long uploadedBy() { return uploadedBy; }
    public Instant createdAt() { return createdAt; }

}
