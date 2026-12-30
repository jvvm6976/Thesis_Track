package com.example.demo.services;

import com.example.demo.exceptions.ApiError;
import com.example.demo.model.*;
import com.example.demo.repositories.*;
import org.springframework.stereotype.Component;

@Component
class Access {
    private final TopicRepository topics;
    private final TaskRepository tasks;
    private final DocumentRepository documents;

    Access(TopicRepository topics, TaskRepository tasks, DocumentRepository documents) {
        this.topics = topics;
        this.tasks = tasks;
        this.documents = documents;
    }

    Topic topic(Long actor, Long topicId) {
        Topic topic = topics.findById(topicId).orElseThrow(ApiError::missing);
        topic.requireMember(actor);
        return topic;
    }

    Topic taskTopic(Long actor, Long taskId) {
        return topic(actor, tasks.topicOf(taskId).orElseThrow(ApiError::missing));
    }

    // Serialize plan mutations, submissions and uploads by topic before loading
    // a managed task, so a concurrent decision cannot leave a stale version.
    Topic lockTaskTopic(Long taskId) {
        Long id = tasks.topicOf(taskId).orElseThrow(ApiError::missing);
        return lockTopic(id);
    }

    Topic lockTopic(Long topicId) {
        return topics.lock(topicId).orElseThrow(ApiError::missing);
    }

    Task editable(Long actor, Long taskId) {
        lockTaskTopic(taskId).requireStudent(actor);
        Task task = tasks.findById(taskId).orElseThrow(ApiError::missing);
        task.requireEditable();
        return task;
    }

    Document document(Long actor, Long documentId) {
        Document doc = documents.findById(documentId).orElseThrow(ApiError::missing);
        taskTopic(actor, doc.taskId());
        return doc;
    }
}
