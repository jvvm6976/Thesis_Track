package com.example.demo.repositories;

import com.example.demo.model.Review;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByTaskIdOrderById(Long taskId);
    boolean existsByDocumentId(Long documentId);
}
