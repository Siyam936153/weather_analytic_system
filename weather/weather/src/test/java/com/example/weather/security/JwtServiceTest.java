package com.example.weather.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private static final String SECRET = "unit-test-secret-that-is-at-least-32-chars";

    @Test
    void validTokenReturnsItsUsername() {
        JwtService service = new JwtService(SECRET, 60);

        String token = service.generateToken("admin123");

        assertEquals("admin123", service.validateAndGetUsername(token).orElseThrow());
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService service = new JwtService(SECRET, 60);
        String token = service.generateToken("admin123");
        String tampered = token.substring(0, token.length() - 2) + (token.endsWith("AA") ? "BB" : "AA");

        assertTrue(service.validateAndGetUsername(tampered).isEmpty());
    }

    @Test
    void garbageTokenIsRejected() {
        JwtService service = new JwtService(SECRET, 60);

        assertTrue(service.validateAndGetUsername("not-a-jwt").isEmpty());
        assertTrue(service.validateAndGetUsername("").isEmpty());
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService service = new JwtService(SECRET, -1);

        String token = service.generateToken("admin123");

        assertTrue(service.validateAndGetUsername(token).isEmpty());
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        JwtService issuer = new JwtService("another-secret-that-is-also-32-characters!", 60);
        JwtService verifier = new JwtService(SECRET, 60);

        assertTrue(verifier.validateAndGetUsername(issuer.generateToken("admin123")).isEmpty());
    }

    @Test
    void shortSecretIsRefused() {
        assertThrows(IllegalStateException.class, () -> new JwtService("too-short", 60));
    }

    @Test
    void blankSecretFallsBackToRandomKey() {
        JwtService service = new JwtService("", 60);

        String token = service.generateToken("admin123");

        assertEquals("admin123", service.validateAndGetUsername(token).orElseThrow());
    }
}
