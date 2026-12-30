package com.example.demo.dtos;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.NotBlank;

import java.util.*;
import lombok.*;

@Data
@Builder
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UserDTO {
	@JsonProperty("full_name")
	@NotBlank(message = "Name is required")
	private String fullName;

	@JsonProperty("phone_number")
	@NotBlank(message = "Phone number is required")
	private String phoneNumber;

	private String address;

	@NotBlank(message = "Password is required")
	private String password;

	@JsonProperty("retype_password")
	@NotBlank(message = "Retype password is required")
	private String retypePassword;

	@JsonProperty("date_of_birth")
	@NotBlank(message = "Date of birth is required")
	private Date dateOfBirth;

	@JsonProperty("google_account_id")
	private int googleAccountId;

	@JsonProperty("facebook_account_id")
	private int facebookAccountId;

	@JsonProperty("role_id")
	private long roleId;
}
