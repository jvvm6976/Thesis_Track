package com.example.demo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    boolean existsByName(String name);

    Page<Product> findAll(Pageable pageable); // Phan trang

    @Query("SELECT p from Product p where " +
			"(:categoryId is null or :categoryId = 0 or p.category.id = :categoryId) " +
			"and (:keywords is null or :keywords = '' or p.name like %:keywords% or p.description like %:keywords%)")
    Page<Product> searchProducts(@Param("categoryId") Long categoryId, @Param("keywords") String keywords, Pageable pageable);

    @Query("select p from Product p where p.id in :productIds")
    List<Product> findProductsByIds(@Param("productIds") List<Long> productIds);
}
