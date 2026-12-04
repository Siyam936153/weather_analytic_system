package com.example.weather.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import com.example.weather.entity.AdminUser;
import com.example.weather.repository.AdminUserRepository;
import com.example.weather.security.JwtService;
import com.example.weather.security.LoginAttemptService;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AdminUserRepository users;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private LoginAttemptService loginAttempts;

    @BeforeEach
    void setUp() {
        users.deleteAll();
        loginAttempts.reset();
    }

    private void saveUser(String username, String storedPassword) {
        AdminUser user = new AdminUser();
        user.setUsername(username);
        user.setPassword(storedPassword);
        users.save(user);
    }

    private ResultActions login(String username, String password) throws Exception {
        return mockMvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"%s\",\"password\":\"%s\"}".formatted(username, password)));
    }

    @Test
    void correctCredentialsReturnAValidToken() throws Exception {
        saveUser("admin123", encoder.encode("12345"));

        String response = login("admin123", "12345")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("admin123"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn().getResponse().getContentAsString();

        String token = response.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
        assertEquals("admin123", jwtService.validateAndGetUsername(token).orElseThrow());
    }

    @Test
    void wrongPasswordIsUnauthorizedAndIssuesNoToken() throws Exception {
        saveUser("admin123", encoder.encode("12345"));

        login("admin123", "wrong")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid username or password"))
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void unknownUserIsUnauthorizedWithTheSameMessage() throws Exception {
        login("nobody", "12345")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid username or password"));
    }

    @Test
    void blankFieldsAreABadRequest() throws Exception {
        login("", "")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.username").value("Username is required"))
                .andExpect(jsonPath("$.errors.password").value("Password is required"));
    }

    @Test
    void legacyPlainTextPasswordIsAcceptedOnceThenReplacedByAHash() throws Exception {
        saveUser("admin123", "12345");

        login("admin123", "12345").andExpect(status().isOk());

        String stored = users.findByUsername("admin123").orElseThrow().getPassword();
        assertTrue(stored.startsWith("$2"), "password should now be a BCrypt hash");
        assertTrue(encoder.matches("12345", stored));
        login("admin123", "12345").andExpect(status().isOk());
    }

    @Test
    void wrongPasswordDoesNotUpgradeALegacyPlainTextPassword() throws Exception {
        saveUser("admin123", "12345");

        login("admin123", "99999").andExpect(status().isUnauthorized());

        assertEquals("12345", users.findByUsername("admin123").orElseThrow().getPassword());
    }

    @Test
    void fiveWrongPasswordsLockLoginEvenForTheCorrectPassword() throws Exception {
        saveUser("admin123", encoder.encode("12345"));

        for (int i = 0; i < 5; i++) {
            login("admin123", "wrong").andExpect(status().isUnauthorized());
        }

        login("admin123", "12345")
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Too many failed attempts")))
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void aSuccessfulLoginResetsTheFailureCount() throws Exception {
        saveUser("admin123", encoder.encode("12345"));

        for (int i = 0; i < 4; i++) {
            login("admin123", "wrong").andExpect(status().isUnauthorized());
        }
        login("admin123", "12345").andExpect(status().isOk());

        for (int i = 0; i < 4; i++) {
            login("admin123", "wrong").andExpect(status().isUnauthorized());
        }
        login("admin123", "12345").andExpect(status().isOk());
    }

    @Test
    void lockoutAppliesToUnknownUsernamesToo() throws Exception {
        for (int i = 0; i < 5; i++) {
            login("ghost", "wrong").andExpect(status().isUnauthorized());
        }
        login("ghost", "wrong").andExpect(status().isTooManyRequests());
    }

    @Test
    void lockoutForOneUsernameDoesNotBlockAnother() throws Exception {
        saveUser("admin123", encoder.encode("12345"));
        saveUser("other456", encoder.encode("12345"));

        for (int i = 0; i < 5; i++) {
            login("admin123", "wrong").andExpect(status().isUnauthorized());
        }

        login("other456", "12345").andExpect(status().isOk());
    }
}
