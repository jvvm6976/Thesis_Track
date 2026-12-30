package com.example.demo.services;

import com.example.demo.components.JwtTokenUtils;
import com.example.demo.exceptions.PermissionDeniedException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.dtos.UserDTO;
import com.example.demo.exceptions.DataNotFoundException;
import com.example.demo.model.Role;
import com.example.demo.model.User;
import com.example.demo.repositories.RoleRepository;
import com.example.demo.repositories.UserRepository;

import lombok.RequiredArgsConstructor;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService implements UserServiceInterface {
	private final UserRepository userRepository;
	private final RoleRepository roleRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtTokenUtils jwtTokenUtil;
	private final AuthenticationManager authenticationManager;
	@Override
	public void createUser(UserDTO userDTO) throws Exception{
		// Register user
		String phoneNumber = userDTO.getPhoneNumber();
		if (userRepository.existsByPhoneNumber(phoneNumber)) {
			throw new DataIntegrityViolationException("Phone number already existed");
		}
		Role role = roleRepository.findById(userDTO.getRoleId()).orElseThrow(() -> new DataNotFoundException("Role not found"));
		if(role.getName().toUpperCase().equals(Role.ADMIN)){
			throw new PermissionDeniedException("You cannot register an admin account");
		}
		// convert from userDTO => user
		User newUser = User.builder()
				.fullName(userDTO.getFullName())
				.phoneNumber(userDTO.getPhoneNumber())
				.password(userDTO.getPassword())
				.address(userDTO.getAddress())
				.dateOfBirth(userDTO.getDateOfBirth())
				.facebookAccountId(userDTO.getFacebookAccountId())
				.googleAccountId(userDTO.getGoogleAccountId())
				.build();
		newUser.setRole(role);
		// Kiểm tra nếu có accountId, ko yêu cầu password
		if (userDTO.getFacebookAccountId() == 0 && userDTO.getGoogleAccountId() == 0) {
			String password = userDTO.getPassword();
			String encodedPassword = passwordEncoder.encode(password);
			newUser.setPassword(encodedPassword);
		}
		userRepository.save(newUser);
	}

	@Override
	public String login(String phoneNumber, String password) throws Exception {
		Optional<User> optionalUser = userRepository.findByPhoneNumber(phoneNumber);
		if(optionalUser.isEmpty()){
			throw new DataNotFoundException("Invalid phone number / password");
		}
		// Muốn trả về JWT token ?
		User exsitingUser = optionalUser.get();
		// Check password
		if (exsitingUser.getFacebookAccountId() == 0 && exsitingUser.getGoogleAccountId() == 0) {
			if (!passwordEncoder.matches(password, exsitingUser.getPassword())){
				throw new BadCredentialsException("Wrong phone number or password");
			}
		}
		UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(phoneNumber, password, exsitingUser.getAuthorities());
		// Authenticate with Java Spring Security
		authenticationManager.authenticate(authenticationToken);
		return jwtTokenUtil.generateToken(exsitingUser);
	}

	@Override
	public User getUserDetailsFromToken(String token) throws Exception {
		if(jwtTokenUtil.isExpired(token)){
			throw new Exception("Token is expired");
		}
		String phoneNumber = jwtTokenUtil.extractPhoneNumber(token);
		Optional<User> user = userRepository.findByPhoneNumber(phoneNumber);
		if(user.isPresent()){
			return user.get();
		}else{
			throw new Exception("User not found");
		}
	}

}
