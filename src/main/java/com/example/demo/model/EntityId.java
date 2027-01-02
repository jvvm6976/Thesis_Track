package com.example.demo.model;

import jakarta.persistence.*;

@MappedSuperclass
public abstract class EntityId {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    public Long id() { return id; }
}
