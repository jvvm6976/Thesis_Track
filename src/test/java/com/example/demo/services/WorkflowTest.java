package com.example.demo.services;

import com.example.demo.dtos.Requests.*;
import com.example.demo.exceptions.ApiError;
import com.example.demo.model.*;
import com.example.demo.repositories.*;
import com.example.demo.responses.Views.TopicView;
import com.example.demo.storage.FileStorageService;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class WorkflowTest {
    private final User student = user(1L, User.Role.STUDENT);
    private final User lecturer = user(2L, User.Role.LECTURER);
    private final Topic topic = new Topic("Đề tài", List.of(student), lecturer);

    private User user(Long id, User.Role role) {
        var user = new User("Tên", "a@example.test", "", role);
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    private Task task(int weight) {
        var task = new Task(1L, 1);
        task.edit("Nội dung", null, BigDecimal.valueOf(weight), LocalDate.now());
        return task;
    }

    @Test
    void onlyAssignedStudentCanReplaceThePlanAndOnlyMembersCanReadIt() {
        Access access = mock(Access.class);
        when(access.lockTopic(7L)).thenReturn(topic);
        var storage = mock(FileStorageService.class);
        var service = new DocumentService(access, null, null, storage);
        assertThat(new TopicView(topic, List.of()).planFile()).isNull();
        assertThatThrownBy(() -> service.downloadPlan(2L, 7L)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> service.replacePlan(2L, 7L, null)).isInstanceOf(ApiError.class);
        topic.replacePlanFile(new PlanFile("sample", "plan.pdf", 12L, Upload.PDF, Instant.now()));
        assertThatThrownBy(() -> service.downloadPlan(3L, 7L)).isInstanceOf(ApiError.class);
        verifyNoInteractions(storage);
        assertThat(service.downloadPlan(2L, 7L).name()).isEqualTo("plan.pdf");
        verify(storage).download("sample");
    }

    @Test
    void replacingThePlanDeletesOnlyTheUnusedObject() {
        Access access = mock(Access.class);
        when(access.lockTopic(7L)).thenReturn(topic);
        var storage = mock(FileStorageService.class);
        var service = new DocumentService(access, null, null, storage);
        var docx = new MockMultipartFile("file", "plan.docx", Upload.DOCX, DemoData.word("A", "B", "C"));
        for (int result : List.of(TransactionSynchronization.STATUS_COMMITTED, TransactionSynchronization.STATUS_ROLLED_BACK)) {
            reset(storage);
            topic.replacePlanFile(new PlanFile("old", "a.pdf", 12L, Upload.PDF, Instant.now()));
            TransactionSynchronizationManager.initSynchronization();
            try {
                var view = service.replacePlan(1L, 7L, docx);
                assertThat(view.originalName()).isEqualTo("plan.docx");
                String key = topic.planFile().objectKey();
                verify(storage, never()).delete(anyString());
                TransactionSynchronizationManager.getSynchronizations().forEach(s -> s.afterCompletion(result));
                boolean commit = result == TransactionSynchronization.STATUS_COMMITTED;
                verify(storage).delete(commit ? "old" : key);
                verify(storage, never()).delete(commit ? key : "old");
            } finally {
                TransactionSynchronizationManager.clearSynchronization();
            }
        }
    }

    @Test
    void rolesAreScopedToTheTopic() {
        topic.requireStudent(1L);
        topic.requireLecturer(2L);
        assertThatThrownBy(() -> topic.requireLecturer(1L)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> topic.requireStudent(2L)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> topic.requireMember(3L)).isInstanceOf(ApiError.class);
    }

    @Test
    void onlyCompletedTasksContributeToProgress() {
        var first = task(20);
        var pending = task(30);
        var plan = List.of(first, pending, task(50));
        first.submit(1L);
        first.review(1L, Review.Decision.APPROVED);
        pending.submit(2L);
        assertThat(new TopicView(topic, plan).progress()).isEqualByComparingTo("20");
        assertThatThrownBy(first::requireEditable).isInstanceOf(ApiError.class);
        assertThatThrownBy(pending::requireEditable).isInstanceOf(ApiError.class);
        pending.review(2L, Review.Decision.APPROVED);
        assertThat(new TopicView(topic, plan).progress()).isEqualByComparingTo("50");
    }

    @Test
    void reviewMustMatchTheSubmittedVersionAndOnlyApplyOnce() {
        Task task = task(100);
        task.submit(12L);
        assertThatThrownBy(() -> task.review(11L, Review.Decision.APPROVED)).isInstanceOf(ApiError.class);
        task.review(12L, Review.Decision.CHANGES_REQUESTED);
        assertThat(task.status()).isEqualTo(Task.Status.IN_PROGRESS);
        assertThat(task.submittedDocumentId()).isNull();
        assertThatThrownBy(() -> task.review(12L, Review.Decision.APPROVED)).isInstanceOf(ApiError.class);
    }

    @Test
    void submittingAnIncompletePlanFailsBeforeAnyStateChange() {
        Access access = mock(Access.class);
        var tasks = mock(TaskRepository.class);
        Task task = task(70);
        when(access.editable(1L, 5L)).thenReturn(task);
        when(tasks.findByTopicIdInOrderBySortOrder(List.of(1L))).thenReturn(List.of(task, task(20)));
        var service = new PlanService(access, null, tasks, null, null);
        assertThatThrownBy(() -> service.submit(1L, 5L, new Submit(8L)))
            .isInstanceOf(ApiError.class).hasMessageContaining("100%");
        assertThat(task.status()).isEqualTo(Task.Status.IN_PROGRESS);
    }

    @Test
    void olderAndAlreadyReviewedVersionsCannotBeSubmitted() {
        var documents = mock(DocumentRepository.class);
        var reviews = mock(ReviewRepository.class);
        var latest = new Document(1L, "file.pdf", "key", Upload.PDF, 100, 2, 1L);
        ReflectionTestUtils.setField(latest, "id", 3L);
        when(documents.findFirstByTaskIdOrderByVersionDesc(1L)).thenReturn(Optional.of(latest));
        when(reviews.existsByDocumentId(3L)).thenReturn(true);
        var service = new DocumentService(null, documents, reviews, null);
        assertThatThrownBy(() -> service.requireLatest(1L, 2L)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> service.requireLatest(1L, 3L)).isInstanceOf(ApiError.class);
    }
}
