package com.example.demo.repositories;

import com.example.demo.model.Topic;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.*;

public interface TopicRepository extends JpaRepository<Topic, Long> {
    @EntityGraph(attributePaths = {"students", "lecturer"})
    @Query("""
        select t from Topic t
        where t.lecturer.id = :actor or t.id in
            (select team.id from Topic team join team.students memberStudent where memberStudent.id = :actor)
        order by t.id
        """)
    List<Topic> visibleTo(Long actor);

    boolean existsByStudentsIdIn(Collection<Long> ids);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Topic t where t.id = :id")
    Optional<Topic> lock(Long id);
}
