package com.example.demo.model;
import lombok.*;
import jakarta.persistence.*;
@Entity
@Data
@Table(name = "roles")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Role {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private long id;
	
	@Column(name = "name", nullable = false)
	private String name;

	public static String ADMIN = "Admin";
	public static String USER = "User";
}
