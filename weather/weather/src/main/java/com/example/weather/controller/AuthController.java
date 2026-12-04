package com.example.weather.controller;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.weather.entity.AdminUser;
import com.example.weather.repository.AdminUserRepository;
import com.example.weather.security.JwtService;
import com.example.weather.security.LoginAttemptService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final Pattern BCRYPT_HASH = Pattern.compile("^\\$2[aby]\\$\\d{2}\\$.{53}$");

    @Autowired
    private AdminUserRepository adminUserRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private LoginAttemptService loginAttempts;

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(
            @Valid @RequestBody LoginRequest request, HttpServletRequest http) {
        String clientIp = http.getRemoteAddr();

        long waitSeconds = loginAttempts.secondsUntilAllowed(clientIp, request.username());
        if (waitSeconds > 0) {
            long minutes = (waitSeconds + 59) / 60;
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .header(HttpHeaders.RETRY_AFTER, String.valueOf(waitSeconds))
                    .body(Map.of("message", "Too many failed attempts. Try again in " + minutes
                            + (minutes == 1 ? " minute." : " minutes.")));
        }

        Optional<AdminUser> found = adminUserRepository.findByUsername(request.username());

        if (found.isEmpty() || !passwordMatches(found.get(), request.password())) {
            loginAttempts.recordFailure(clientIp, request.username());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid username or password"));
        }

        loginAttempts.recordSuccess(clientIp, request.username());
        String username = found.get().getUsername();
        return ResponseEntity.ok(Map.of("token", jwtService.generateToken(username), "username", username));
    }

    private boolean passwordMatches(AdminUser user, String rawPassword) {
        String stored = user.getPassword();
        if (stored == null) {
            return false;
        }
        if (BCRYPT_HASH.matcher(stored).matches()) {
            return passwordEncoder.matches(rawPassword, stored);
        }

        // Legacy plain-text password: accept it once, then store a BCrypt hash instead.
        boolean matches = MessageDigest.isEqual(
                stored.getBytes(StandardCharsets.UTF_8), rawPassword.getBytes(StandardCharsets.UTF_8));
        if (matches) {
            user.setPassword(passwordEncoder.encode(rawPassword));
            adminUserRepository.save(user);
        }
        return matches;
    }

    public record LoginRequest(
            @NotBlank(message = "Username is required") String username,
            @NotBlank(message = "Password is required") String password) {
    }
}
