package com.example.demo.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.*;

public interface UserRepository extends JpaRepository<User, Long> {
	boolean existsByPhoneNumber(String phoneNumber);
	Optional<User> findByPhoneNumber(String phoneNumber);
}
