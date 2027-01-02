package com.example.demo.services;

import com.example.demo.dtos.Requests.Login;
import com.example.demo.exceptions.ApiError;
import com.example.demo.model.User;
import com.example.demo.repositories.UserRepository;
import com.example.demo.responses.Views.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder tokens;
    private final String dummyHash;

    public AuthService(UserRepository users, PasswordEncoder passwords, JwtEncoder tokens) {
        this.users = users;
        this.passwords = passwords;
        this.tokens = tokens;
        this.dummyHash = passwords.encode(UUID.randomUUID().toString());
    }

    public Session login(Login input) {
        User user = users.findByEmail(input.email().toLowerCase(Locale.ROOT)).orElse(null);
        if (!passwords.matches(input.password(), user == null ? dummyHash : user.passwordHash()) || user == null) {
            throw new ApiError(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không đúng.");
        }
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer("thesis-track").subject(user.id().toString())
            .issuedAt(now).expiresAt(now.plus(12, ChronoUnit.HOURS)).build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = tokens.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new Session(token, new UserView(user));
    }

    public UserView me(Long id) {
        return new UserView(users.findById(id).orElseThrow(ApiError::forbidden));
    }
}
