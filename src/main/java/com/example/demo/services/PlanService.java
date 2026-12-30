package com.example.demo.services;

import com.example.demo.dtos.Requests.*;
import com.example.demo.exceptions.ApiError;
import com.example.demo.model.*;
import com.example.demo.repositories.*;
import com.example.demo.responses.Views.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PlanService {
    private final Access access;
    private final TopicRepository topics;
    private final TaskRepository tasks;
    private final ReviewRepository reviews;
    private final DocumentService documents;

    PlanService(Access access, TopicRepository topics, TaskRepository tasks, ReviewRepository reviews,
                DocumentService documents) {
        this.access = access;
        this.topics = topics;
        this.tasks = tasks;
        this.reviews = reviews;
        this.documents = documents;
    }

    public List<TopicView> list(Long actor) {
        List<Topic> visible = topics.findByStudentIdOrLecturerIdOrderById(actor, actor);
        var ids = visible.stream().map(Topic::id).toList();
        Map<Long, List<Task>> plans = tasks.findByTopicIdInOrderBySortOrder(ids).stream()
            .collect(Collectors.groupingBy(Task::topicId));
        return visible.stream().map(t -> new TopicView(t, plans.getOrDefault(t.id(), List.of()))).toList();
    }

    public TopicView topic(Long actor, Long topicId) {
        return new TopicView(access.topic(actor, topicId), plan(topicId));
    }

    private List<Task> plan(Long topicId) {
        return tasks.findByTopicIdInOrderBySortOrder(List.of(topicId));
    }

    @Transactional
    public TaskView add(Long actor, Long topicId, TaskInput input) {
        topics.lock(topicId).orElseThrow(ApiError::missing).requireStudent(actor);
        List<Task> plan = plan(topicId);
        int order = plan.isEmpty() ? 1 : plan.getLast().sortOrder() + 1;
        var task = new Task(topicId, order);
        task.edit(input.name(), input.description(), input.weight(), input.deadline());
        return new TaskView(tasks.save(task));
    }

    @Transactional
    public TaskView edit(Long actor, Long taskId, TaskInput input) {
        Task task = access.editable(actor, taskId);
        task.edit(input.name(), input.description(), input.weight(), input.deadline());
        return new TaskView(task);
    }

    @Transactional
    public void delete(Long actor, Long taskId) {
        Task task = access.editable(actor, taskId);
        documents.removeFilesAfterCommit(taskId);
        tasks.delete(task);
    }

    @Transactional
    public TaskView submit(Long actor, Long taskId, Submit input) {
        Task task = access.editable(actor, taskId);
        BigDecimal sum = plan(task.topicId()).stream().map(Task::weight).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (sum.compareTo(BigDecimal.valueOf(100)) != 0) {
            throw ApiError.conflict("Tổng trọng số kế hoạch phải bằng 100% trước khi gửi duyệt.");
        }
        documents.requireLatest(taskId, input.documentId());
        task.submit(input.documentId());
        return new TaskView(task);
    }

    @Transactional
    public TaskView review(Long actor, Long taskId, ReviewInput input) {
        access.lockTaskTopic(taskId).requireLecturer(actor);
        Task task = tasks.findById(taskId).orElseThrow(ApiError::missing);
        String content = input.content() == null ? "" : input.content().strip();
        if (input.decision() == Review.Decision.CHANGES_REQUESTED && content.isEmpty()) {
            throw ApiError.invalid("Hãy ghi rõ nội dung cần chỉnh sửa.");
        }
        task.review(input.documentId(), input.decision());
        reviews.save(new Review(taskId, input.documentId(), actor, input.decision(), content));
        return new TaskView(task);
    }
}
