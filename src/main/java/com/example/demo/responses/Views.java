package com.example.demo.responses;

import com.example.demo.model.*;
import com.fasterxml.jackson.databind.JsonNode;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class Views {
    private Views() {}

    public record Session(String token, UserView user) {}

    public record UserView(Long id, String fullName, String email, User.Role role) {
        public UserView(User u) { this(u.id(), u.fullName(), u.email(), u.role()); }
    }

    public record TaskView(Long id, Long topicId, String name, String description, BigDecimal weight,
                           LocalDate deadline, Task.Status status, Long submittedDocumentId, int sortOrder) {
        public TaskView(Task t) {
            this(t.id(), t.topicId(), t.name(), t.description(), t.weight(), t.deadline(),
                 t.status(), t.submittedDocumentId(), t.sortOrder());
        }
    }

    public record PlanFileView(String originalName, long sizeBytes, Instant createdAt) {
        public static PlanFileView of(PlanFile file) {
            return file == null ? null : new PlanFileView(file.originalName(), file.sizeBytes(), file.createdAt());
        }
    }

    public record TopicView(Long id, String name, List<UserView> students, UserView lecturer,
                            BigDecimal progress, List<TaskView> tasks, PlanFileView planFile) {
        public TopicView(Topic topic, List<Task> plan) {
            this(topic.id(), topic.name(), topic.students().stream().map(UserView::new).toList(),
                new UserView(topic.lecturer()),
                plan.stream().filter(t -> t.status() == Task.Status.COMPLETED)
                    .map(Task::weight).reduce(BigDecimal.ZERO, BigDecimal::add),
                plan.stream().map(TaskView::new).toList(), PlanFileView.of(topic.planFile()));
        }
    }

    public record ReviewView(Long id, Long documentId, Review.Decision decision, String content, Instant createdAt) {
        public ReviewView(Review r) { this(r.id(), r.documentId(), r.decision(), r.content(), r.createdAt()); }
    }

    public record DocumentView(Long id, Long taskId, String originalName, String mimeType, long sizeBytes,
                               int version, Instant createdAt, List<ReviewView> reviews) {
        public DocumentView(Document d, List<ReviewView> reviews) {
            this(d.id(), d.taskId(), d.originalName(), d.mimeType(), d.sizeBytes(), d.version(), d.createdAt(), reviews);
        }
    }

    public record CommentView(Long id, Long documentId, UserView author, String content, Long parentId,
                              String selectedText, JsonNode anchorData, Comment.Status status, Instant createdAt) {
        public CommentView(Comment c) {
            this(c.id(), c.documentId(), new UserView(c.author()), c.content(), c.parentId(),
                 c.selectedText(), c.anchorData(), c.status(), c.createdAt());
        }
    }
}
