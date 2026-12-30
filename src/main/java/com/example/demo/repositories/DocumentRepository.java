package com.example.demo.repositories;

import com.example.demo.model.Document;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByTaskIdOrderByVersionDesc(Long taskId);
    Optional<Document> findFirstByTaskIdOrderByVersionDesc(Long taskId);
}
