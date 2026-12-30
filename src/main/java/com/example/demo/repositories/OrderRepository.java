package com.example.demo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.Order;
import java.util.*;

public interface OrderRepository extends JpaRepository<Order, Long>{
	
	// Tim don hang cua 1 user
    List<Order> findByUserId(long userId);
}
