package com.example.demo.services;

import com.example.demo.dtos.Requests.*;
import com.example.demo.exceptions.ApiError;
import com.example.demo.model.*;
import com.example.demo.repositories.*;
import com.example.demo.responses.Views.*;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TeamService {
    private final UserRepository users;
    private final TopicRepository topics;
    private final TaskRepository tasks;
    private final PasswordEncoder passwords;

    TeamService(UserRepository users, TopicRepository topics, TaskRepository tasks, PasswordEncoder passwords) {
        this.users = users;
        this.topics = topics;
        this.tasks = tasks;
        this.passwords = passwords;
    }

    private User lecturer(Long actor) {
        return users.findById(actor).filter(u -> u.role() == User.Role.LECTURER)
            .orElseThrow(ApiError::forbidden);
    }

    public List<UserView> available(Long actor) {
        lecturer(actor);
        return users.unassigned(User.Role.STUDENT).stream().map(UserView::new).toList();
    }

    @Transactional
    public UserView createStudent(Long actor, NewStudent input) {
        lecturer(actor);
        if (input.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw ApiError.invalid("Mật khẩu vượt quá 72 byte. Hãy dùng mật khẩu ngắn hơn.");
        }
        if (users.existsByEmailIgnoreCase(input.email())) throw duplicateEmail();
        User student = new User(input.fullName(), input.email(), passwords.encode(input.password()), User.Role.STUDENT);
        try {
            return new UserView(users.saveAndFlush(student));
        } catch (DataIntegrityViolationException concurrentInsert) {
            // Another lecturer can register this email between the check and insert.
            throw duplicateEmail();
        }
    }

    private ApiError duplicateEmail() {
        return ApiError.conflict("Email này đã được sử dụng.");
    }

    @Transactional
    public TopicView createTopic(Long actor, NewTopic input) {
        User owner = lecturer(actor);
        var topic = new Topic(input.name(), claimStudents(input.studentIds()), owner);
        return new TopicView(topics.save(topic), List.of());
    }

    @Transactional
    public TopicView addStudents(Long actor, Long topicId, AddStudents input) {
        lecturer(actor);
        Topic topic = topics.lock(topicId).orElseThrow(ApiError::missing);
        topic.requireLecturer(actor);
        topic.addStudents(claimStudents(input.studentIds()));
        return new TopicView(topic, tasks.findByTopicIdInOrderBySortOrder(List.of(topicId)));
    }

    private List<User> claimStudents(List<Long> ids) {
        if (new HashSet<>(ids).size() != ids.size()) {
            throw ApiError.invalid("Không thể chọn cùng một sinh viên nhiều lần.");
        }
        // Lock in ID order before checking assignments. A competing transaction
        // must finish before the next query sees the current memberships.
        var selected = users.lockForAssignment(ids);
        if (selected.size() != ids.size() || selected.stream().anyMatch(u -> u.role() != User.Role.STUDENT)) {
            throw ApiError.invalid("Danh sách có tài khoản không phải sinh viên hoặc không còn tồn tại.");
        }
        if (topics.existsByStudentsIdIn(ids)) {
            throw ApiError.conflict("Có sinh viên đã được gán đề tài. Vui lòng chọn lại.");
        }
        return selected;
    }
}
