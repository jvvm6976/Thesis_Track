package com.example.demo.services;

import com.example.demo.dtos.Requests.*;
import com.example.demo.exceptions.ApiError;
import com.example.demo.model.Topic;
import com.example.demo.model.User;
import com.example.demo.repositories.*;
import com.example.demo.responses.Views.UserView;
import jakarta.validation.Validation;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class TeamServiceTest {
    private final UserRepository users = mock(UserRepository.class);
    private final TopicRepository topics = mock(TopicRepository.class);
    private final TaskRepository tasks = mock(TaskRepository.class);
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder(4);
    private final TeamService service = new TeamService(users, topics, tasks, passwords);
    private final User lecturer = user(1L, User.Role.LECTURER);
    private final User first = user(2L, User.Role.STUDENT);
    private final User second = user(3L, User.Role.STUDENT);
    private final Topic existing = new Topic("Đề tài", List.of(first), lecturer);

    private static User user(Long id, User.Role role) {
        var user = new User("Tên " + id, id + "@example.test", "", role);
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    @BeforeEach
    void setup() {
        when(users.findById(1L)).thenReturn(Optional.of(lecturer));
        when(users.findById(2L)).thenReturn(Optional.of(first));
        when(topics.lock(7L)).thenReturn(Optional.of(existing));
    }

    @Test
    void studentsCannotManageTopicsOrListAccounts() {
        assertThatThrownBy(() -> service.available(2L)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> service.createStudent(2L, null)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> service.createTopic(2L, null)).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> service.addStudents(2L, 7L, null)).isInstanceOf(ApiError.class);
        verify(users, never()).unassigned(any());
        verify(users, never()).saveAndFlush(any());
        verify(topics, never()).save(any());
    }

    @Test
    void onlyLecturerInChargeCanAddMembers() {
        when(users.findById(8L)).thenReturn(Optional.of(user(8L, User.Role.LECTURER)));
        assertThatThrownBy(() -> service.addStudents(8L, 7L, new AddStudents(List.of(3L))))
            .isInstanceOf(ApiError.class);
        assertThat(existing.students()).containsExactly(first);
    }

    @Test
    void studentAccountNormalizesEmailAndStoresBcryptOnly() {
        var input = new NewStudent("  Gia Hân  ", "  Han@Example.Test ", "Tài khoản thử");
        when(users.saveAndFlush(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            assertThat(saved.role()).isEqualTo(User.Role.STUDENT);
            assertThat(passwords.matches(input.password(), saved.passwordHash())).isTrue();
            return saved;
        });
        UserView result = service.createStudent(1L, input);
        assertThat(result.email()).isEqualTo("han@example.test");
        assertThat(result.fullName()).isEqualTo("Gia Hân");
        assertThat(result.role()).isEqualTo(User.Role.STUDENT);
    }

    @Test
    void duplicateAccountsIncludingRacingInsertsAreRejected() {
        var input = new NewStudent("Gia Hân", "Han@Example.Test", "Tài khoản thử");
        when(users.existsByEmailIgnoreCase("han@example.test")).thenReturn(true, false);
        when(users.saveAndFlush(any(User.class))).thenThrow(new DataIntegrityViolationException("duplicate"));
        for (int i = 0; i < 2; i++) {
            assertThatThrownBy(() -> service.createStudent(1L, input))
                .isInstanceOf(ApiError.class).hasMessageContaining("Email");
        }
        verify(users).saveAndFlush(any(User.class));
    }

    @Test
    void invalidInputsAreRejectedBeforePersistence() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertThat(validator.validate(new NewStudent("An", "an@example.test", "1234567"))).isNotEmpty();
            assertThat(validator.validate(new NewTopic("A", List.of()))).isNotEmpty();
            assertThat(validator.validate(new NewTopic("A", List.of(1L, 2L, 3L, 4L, 5L)))).isNotEmpty();
            assertThat(validator.validate(new AddStudents(List.of(-1L)))).isNotEmpty();
        }
        var tooLongInBytes = new NewStudent("An", "an@example.test", "ệ".repeat(25));
        assertThatThrownBy(() -> service.createStudent(1L, tooLongInBytes))
            .isInstanceOf(ApiError.class).hasMessageContaining("72 byte");
        verify(users, never()).saveAndFlush(any());
    }

    @Test
    void onlyFreeStudentsCanBeSelectedAndMixedAssignmentIsAtomic() {
        when(users.unassigned(User.Role.STUDENT)).thenReturn(List.of(second));
        assertThat(service.available(1L)).containsExactly(new UserView(second));
        var both = List.of(2L, 3L);
        when(users.lockForAssignment(both)).thenReturn(List.of(first, second));
        when(topics.existsByStudentsIdIn(both)).thenReturn(true);
        assertThatThrownBy(() -> service.createTopic(1L, new NewTopic("A", both))).isInstanceOf(ApiError.class);
        assertThatThrownBy(() -> service.addStudents(1L, 7L, new AddStudents(both))).isInstanceOf(ApiError.class);
        assertThat(existing.students()).containsExactly(first);
        verify(topics, never()).save(any());
    }

    @Test
    void invalidRoleUnknownAndRepeatedAccountsAreRejected() {
        when(users.lockForAssignment(List.of(1L))).thenReturn(List.of(lecturer));
        for (var ids : List.of(List.of(1L), List.of(9L), List.of(3L, 3L))) {
            assertThatThrownBy(() -> service.createTopic(1L, new NewTopic("A", ids))).isInstanceOf(ApiError.class);
        }
        verify(topics, never()).save(any());
    }

    @Test
    void creatingATopicAssignsAllSelectedStudentsToCurrentLecturer() {
        var ids = List.of(2L, 3L);
        when(users.lockForAssignment(ids)).thenReturn(List.of(first, second));
        when(topics.save(any(Topic.class))).thenAnswer(call -> call.getArgument(0));
        var result = service.createTopic(1L, new NewTopic("  Đề tài mới  ", ids));
        assertThat(result.name()).isEqualTo("Đề tài mới");
        assertThat(result.lecturer()).isEqualTo(new UserView(lecturer));
        assertThat(result.students()).containsExactly(new UserView(first), new UserView(second));
        assertThat(result.tasks()).isEmpty();
    }

    @Test
    void appendedStudentsSharePermissionAndCannotExceedFour() {
        var ids = List.of(3L, 4L, 5L);
        when(users.lockForAssignment(ids)).thenReturn(
            List.of(second, user(4L, User.Role.STUDENT), user(5L, User.Role.STUDENT)));
        var updated = service.addStudents(1L, 7L, new AddStudents(ids));
        assertThat(updated.students()).extracting(UserView::id).containsExactly(2L, 3L, 4L, 5L);
        for (var member : updated.students()) {
            existing.requireStudent(member.id());
            existing.requireMember(member.id());
            assertThatThrownBy(() -> existing.requireLecturer(member.id())).isInstanceOf(ApiError.class);
        }
        when(users.lockForAssignment(List.of(6L))).thenReturn(List.of(user(6L, User.Role.STUDENT)));
        assertThatThrownBy(() -> service.addStudents(1L, 7L, new AddStudents(List.of(6L))))
            .isInstanceOf(ApiError.class).hasMessageContaining("4 sinh viên");
        assertThat(existing.students()).hasSize(4);
    }
}
