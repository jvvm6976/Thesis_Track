package com.example.demo.services;

import com.example.demo.exceptions.ApiError;
import com.example.demo.model.*;
import com.example.demo.repositories.*;
import com.example.demo.responses.Views.*;
import com.example.demo.storage.FileStorageService;
import java.io.InputStream;
import java.time.Instant;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional(readOnly = true)
public class DocumentService {
    private final Access access;
    private final DocumentRepository documents;
    private final ReviewRepository reviews;
    private final FileStorageService storage;

    DocumentService(Access access, DocumentRepository documents, ReviewRepository reviews, FileStorageService storage) {
        this.access = access;
        this.documents = documents;
        this.reviews = reviews;
        this.storage = storage;
    }

    public List<DocumentView> list(Long actor, Long taskId) {
        access.taskTopic(actor, taskId);
        var byDocument = new HashMap<Long, List<ReviewView>>();
        reviews.findByTaskIdOrderById(taskId).forEach(r -> byDocument.put(r.documentId(), List.of(new ReviewView(r))));
        return documents.findByTaskIdOrderByVersionDesc(taskId).stream()
            .map(d -> new DocumentView(d, byDocument.getOrDefault(d.id(), List.of()))).toList();
    }

    public record Download(String name, String mime, long size, InputStream stream) {}

    public Download download(Long actor, Long documentId) {
        var doc = access.document(actor, documentId);
        return new Download(doc.originalName(), doc.mimeType(), doc.sizeBytes(), storage.download(doc.objectKey()));
    }

    @Transactional
    public Download downloadPlan(Long actor, Long topicId) {
        // Open the stream before a concurrent upload can replace the current file.
        Topic topic = access.lockTopic(topicId);
        topic.requireMember(actor);
        PlanFile file = topic.planFile();
        if (file == null) throw ApiError.missing();
        return new Download(file.originalName(), file.mimeType(), file.sizeBytes(), storage.download(file.objectKey()));
    }

    @Transactional
    public PlanFileView replacePlan(Long actor, Long topicId, MultipartFile file) {
        Topic topic = access.lockTopic(topicId);
        topic.requireStudent(actor);
        Upload upload = Upload.read(file);
        PlanFile previous = topic.planFile();
        String key = put("topics/" + topicId + "/plan/", upload);
        topic.replacePlanFile(new PlanFile(key, upload.name(), (long) upload.bytes().length, upload.mime(), Instant.now()));
        if (previous != null) deleteAfterCommit(List.of(previous.objectKey()));
        return PlanFileView.of(topic.planFile());
    }

    @Transactional
    public DocumentView upload(Long actor, Long taskId, MultipartFile file) {
        Task task = access.editable(actor, taskId);
        return new DocumentView(store(actor, task, Upload.read(file)), List.of());
    }

    Document store(Long actor, Task task, Upload upload) {
        int version = documents.findFirstByTaskIdOrderByVersionDesc(task.id()).map(d -> d.version() + 1).orElse(1);
        String key = put("topics/" + task.topicId() + "/tasks/" + task.id() + "/", upload);
        return documents.save(new Document(task.id(), upload.name(), key, upload.mime(),
            upload.bytes().length, version, actor));
    }

    private String put(String prefix, Upload upload) {
        String key = prefix + UUID.randomUUID() + (upload.mime().equals(Upload.PDF) ? ".pdf" : ".docx");
        storage.upload(key, upload.mime(), upload.bytes());
        // An object upload is not part of the database transaction.
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int status) {
                if (status == STATUS_ROLLED_BACK) storage.delete(key);
            }
        });
        return key;
    }

    void removeFilesAfterCommit(Long taskId) {
        deleteAfterCommit(documents.findByTaskIdOrderByVersionDesc(taskId).stream().map(Document::objectKey).toList());
    }

    private void deleteAfterCommit(List<String> keys) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int status) {
                if (status == STATUS_COMMITTED) keys.forEach(storage::delete);
            }
        });
    }

    void requireLatest(Long taskId, Long documentId) {
        Document latest = documents.findFirstByTaskIdOrderByVersionDesc(taskId)
            .orElseThrow(() -> ApiError.conflict("Hãy tải tài liệu lên trước khi gửi duyệt."));
        if (!latest.id().equals(documentId)) throw ApiError.conflict("Chỉ có thể gửi phiên bản mới nhất.");
        if (reviews.existsByDocumentId(documentId)) {
            throw ApiError.conflict("Hãy tải phiên bản đã chỉnh sửa lên trước khi gửi lại.");
        }
    }
}
