package com.example.demo.model;

import jakarta.persistence.*;
import com.example.demo.exceptions.ApiError;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

@Entity
@Table(name = "topics")
public class Topic extends EntityId {

    public static final int MAX_STUDENTS = 4;

    private String name;
    @OneToMany
    @JoinTable(name = "topic_students", joinColumns = @JoinColumn(name = "topic_id"),
        inverseJoinColumns = @JoinColumn(name = "student_id", unique = true))
    @OrderColumn(name = "slot")
    private List<User> students = new ArrayList<>();
    @ManyToOne(fetch = FetchType.LAZY)
    private User lecturer;
    @Embedded
    private PlanFile planFile;

    protected Topic() {}

    public Topic(String name, List<User> students, User lecturer) {
        this.name = name.strip();
        this.lecturer = lecturer;
        addStudents(students);
    }

    public String name() { return name; }
    public List<User> students() { return List.copyOf(students); }
    public User lecturer() { return lecturer; }
    public PlanFile planFile() { return planFile; }
    public void replacePlanFile(PlanFile file) { planFile = file; }

    public void addStudents(List<User> additions) {
        if (additions.isEmpty()) throw ApiError.invalid("Hãy chọn ít nhất một sinh viên.");
        if (students.size() + additions.size() > MAX_STUDENTS) {
            throw ApiError.conflict("Mỗi đề tài chỉ được có tối đa 4 sinh viên.");
        }
        var ids = new HashSet<Long>();
        students.forEach(student -> ids.add(student.id()));
        for (User student : additions) {
            if (student.role() != User.Role.STUDENT) throw ApiError.invalid("Chỉ được thêm tài khoản sinh viên.");
            if (!ids.add(student.id())) throw ApiError.conflict("Sinh viên đã có trong nhóm.");
        }
        students.addAll(additions);
    }

    public void requireMember(Long userId) {
        if (!lecturer.id().equals(userId)) requireStudent(userId);
    }

    public void requireStudent(Long userId) {
        if (students.stream().noneMatch(student -> student.id().equals(userId))) throw ApiError.forbidden();
    }

    public void requireLecturer(Long userId) {
        if (!lecturer.id().equals(userId)) throw ApiError.forbidden();
    }
}
