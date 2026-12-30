package com.example.demo.model;
import lombok.*;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Data
@Table(name = "tokens")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Token {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private long id;
	
	@Column(name = "token", length = 255)
	private String token;
	
	@Column(name = "token_type", length = 50)
	private String tokenType;
	
	@Column(name = "expiration_date")
	private LocalDateTime expirationDate;
	
	@Column(name = "revoked")
	private boolean revoked;
	
	@Column(name = "expired")
	private boolean expired;
	
	@ManyToOne
	@JoinColumn(name = "user_id")
	private User user;
	
}
