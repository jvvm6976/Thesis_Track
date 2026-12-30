package com.example.demo.repositories;

import com.example.demo.model.Task;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByTopicIdInOrderBySortOrder(Collection<Long> topicIds);

    @Query("select t.topicId from Task t where t.id = :id")
    Optional<Long> topicOf(Long id);
}
