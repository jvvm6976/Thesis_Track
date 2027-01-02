package com.example.demo.repositories;

import com.example.demo.model.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmailIgnoreCase(String email);

    @Query("""
        select u from User u
        where u.role = :role and not exists
            (select 1 from Topic t join t.students s where s.id = u.id)
        order by u.fullName, u.id
        """)
    List<User> unassigned(User.Role role);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from User u where u.id in :ids order by u.id")
    List<User> lockForAssignment(Collection<Long> ids);
}
