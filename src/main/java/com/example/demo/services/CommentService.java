package com.example.demo.services;

import com.example.demo.dtos.Requests.*;
import com.example.demo.exceptions.ApiError;
import com.example.demo.model.*;
import com.example.demo.repositories.*;
import com.example.demo.responses.Views.CommentView;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CommentService {
    private final Access access;
    private final CommentRepository comments;
    private final UserRepository users;

    CommentService(Access access, CommentRepository comments, UserRepository users) {
        this.access = access;
        this.comments = comments;
        this.users = users;
    }

    public List<CommentView> list(Long actor, Long documentId) {
        access.document(actor, documentId);
        return comments.findByDocumentIdOrderById(documentId).stream().map(CommentView::new).toList();
    }

    @Transactional
    public CommentView add(Long actor, Long documentId, NewComment input) {
        Document doc = access.document(actor, documentId);
        validateAnchor(doc.mimeType(), input);
        if (input.parentId() != null) {
            var root = comments.lock(input.parentId()).orElseThrow(ApiError::missing);
            if (!root.documentId().equals(documentId) || root.parentId() != null) {
                throw ApiError.invalid("Nhận xét gốc không thuộc phiên bản này.");
            }
            if (root.status() == Comment.Status.RESOLVED) {
                throw ApiError.conflict("Nhận xét đã được giải quyết.");
            }
        }
        var author = users.getReferenceById(actor);
        return new CommentView(comments.save(new Comment(documentId, author, input.parentId(),
            input.content().strip(), input.selectedText(), input.anchorData())));
    }

    @Transactional
    public CommentView update(Long actor, Long id, EditComment input) {
        Comment comment = comments.lock(id).orElseThrow(ApiError::missing);
        Document doc = access.document(actor, comment.documentId());
        if (input.content() == null && input.status() == null) throw ApiError.invalid("Thiếu nội dung cập nhật.");
        if (input.content() != null) comment.edit(actor, input.content());
        if (input.status() != null) {
            access.taskTopic(actor, doc.taskId()).requireLecturer(actor);
            comment.setStatus(actor, input.status());
        }
        return new CommentView(comment);
    }

    static void validateAnchor(String mime, NewComment input) {
        JsonNode anchor = input.anchorData();
        if (anchor == null && input.selectedText() == null) return;
        if (input.parentId() != null || anchor == null || !anchor.isObject()
            || input.selectedText() == null || input.selectedText().isBlank()
            || anchor.toString().length() > 131072
            || !(Upload.PDF.equals(mime) ? validPdf(anchor) : validText(anchor))) {
            throw ApiError.invalid("Vị trí đoạn trích không hợp lệ cho tài liệu này.");
        }
    }

    private static boolean validText(JsonNode anchor) {
        JsonNode start = anchor.path("start"), end = anchor.path("end");
        return "text".equals(anchor.path("type").asText())
            && start.isInt() && end.isInt() && start.intValue() >= 0 && start.intValue() < end.intValue()
            && anchor.path("prefix").isTextual() && anchor.path("suffix").isTextual();
    }

    private static boolean validPdf(JsonNode anchor) {
        JsonNode page = anchor.path("page"), rects = anchor.path("rects");
        if (!"pdf".equals(anchor.path("type").asText()) || !page.isInt() || page.intValue() < 1
            || !rects.isArray() || rects.isEmpty()) return false;
        for (var rect : rects) {
            for (String key : List.of("x", "y", "w", "h")) {
                var value = rect.path(key);
                if (!value.isNumber() || value.asDouble() < 0 || value.asDouble() > 1) return false;
            }
            if (rect.get("w").asDouble() == 0 || rect.get("h").asDouble() == 0) return false;
        }
        return true;
    }
}
