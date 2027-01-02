package com.example.demo.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.time.Instant;

@Embeddable
public record PlanFile(
    @Column(name = "plan_object_key") String objectKey,
    @Column(name = "plan_original_name") String originalName,
    @Column(name = "plan_size_bytes") Long sizeBytes,
    @Column(name = "plan_mime_type") String mimeType,
    @Column(name = "plan_created_at") Instant createdAt
) {}
