package com.example.demo.model;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User extends EntityId {
    public enum Role { STUDENT, LECTURER }
    private String fullName;
    private String email;
    private String passwordHash;
    @Enumerated(EnumType.STRING)
    private Role role;

    protected User() {}

    public User(String fullName, String email, String passwordHash, Role role) {
        this.fullName = fullName;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public String fullName() { return fullName; }
    public String email() { return email; }
    public String passwordHash() { return passwordHash; }
    public Role role() { return role; }

}
