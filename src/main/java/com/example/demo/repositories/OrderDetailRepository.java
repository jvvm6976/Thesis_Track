package com.example.demo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.OrderDetail;
import java.util.*;

public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long>{
	
	List<OrderDetail> findByOrderId(long orderId);
}
