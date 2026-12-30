package com.example.demo.repositories;

import com.example.demo.model.Topic;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.*;

public interface TopicRepository extends JpaRepository<Topic, Long> {
    @EntityGraph(attributePaths = {"student","lecturer"})
    List<Topic> findByStudentIdOrLecturerIdOrderById(Long studentId, Long lecturerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Topic t where t.id = :id")
    Optional<Topic> lock(Long id);
}
