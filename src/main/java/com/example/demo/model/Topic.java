package com.example.demo.model;

import jakarta.persistence.*;
import com.example.demo.exceptions.ApiError;

@Entity
@Table(name = "topics")
public class Topic extends EntityId {

    private String name;
    @ManyToOne(fetch = FetchType.LAZY)
    private User student;
    @ManyToOne(fetch = FetchType.LAZY)
    private User lecturer;
    @Embedded
    private PlanFile planFile;

    protected Topic() {}

    public Topic(String name, User student, User lecturer) {
        this.name = name;
        this.student = student;
        this.lecturer = lecturer;
    }

    public String name() { return name; }
    public User student() { return student; }
    public User lecturer() { return lecturer; }
    public PlanFile planFile() { return planFile; }
    public void replacePlanFile(PlanFile file) { planFile = file; }

    public void requireMember(Long userId) {
        if (!student.id().equals(userId) && !lecturer.id().equals(userId)) throw ApiError.forbidden();
    }

    public void requireStudent(Long userId) {
        if (!student.id().equals(userId)) throw ApiError.forbidden();
    }

    public void requireLecturer(Long userId) {
        if (!lecturer.id().equals(userId)) throw ApiError.forbidden();
    }
}
