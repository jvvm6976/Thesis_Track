package com.example.demo.services;

import com.example.demo.dtos.UserDTO;
import com.example.demo.model.User;

public interface UserServiceInterface {
	void createUser(UserDTO userDTO) throws Exception;

	String login(String phoneNumber, String password) throws Exception;
	User getUserDetailsFromToken(String token) throws Exception;
}
