package com.example.demo.controllers;

import com.example.demo.components.Actor;
import com.example.demo.dtos.Requests.Login;
import com.example.demo.responses.Views.*;
import com.example.demo.services.AuthService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class AuthController {
    private final AuthService auth;
    private final ApplicationAvailability availability;

    AuthController(AuthService auth, ApplicationAvailability availability) {
        this.auth = auth;
        this.availability = availability;
    }

    @GetMapping("/health")
    ResponseEntity<Map<String,String>> health() {
        boolean ready = availability.getReadinessState() == ReadinessState.ACCEPTING_TRAFFIC;
        return ResponseEntity.status(ready ? 200 : 503).body(Map.of("status", ready ? "UP" : "STARTING"));
    }

    @PostMapping("/auth/login")
    Session login(@Valid @RequestBody Login login) { return auth.login(login); }

    @GetMapping("/auth/me")
    UserView me(@Actor Long actor) { return auth.me(actor); }
}
