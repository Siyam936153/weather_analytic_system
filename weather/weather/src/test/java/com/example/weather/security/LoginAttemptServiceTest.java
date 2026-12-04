package com.example.weather.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicLong;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class LoginAttemptServiceTest {

    private final AtomicLong now = new AtomicLong(1_000_000);
    private LoginAttemptService service;

    @BeforeEach
    void setUp() {
        service = new LoginAttemptService(3, Duration.ofMinutes(10), now::get);
    }

    @Test
    void allowsLoginBeforeTheLimitIsReached() {
        service.recordFailure("1.1.1.1", "admin");
        service.recordFailure("1.1.1.1", "admin");

        assertEquals(0, service.secondsUntilAllowed("1.1.1.1", "admin"));
    }

    @Test
    void locksAfterTheLimitAndReportsTheWait() {
        for (int i = 0; i < 3; i++) {
            service.recordFailure("1.1.1.1", "admin");
        }

        assertEquals(600, service.secondsUntilAllowed("1.1.1.1", "admin"));
    }

    @Test
    void unlocksWhenTheLockTimeHasPassed() {
        for (int i = 0; i < 3; i++) {
            service.recordFailure("1.1.1.1", "admin");
        }
        now.addAndGet(Duration.ofMinutes(10).toMillis());

        assertEquals(0, service.secondsUntilAllowed("1.1.1.1", "admin"));
    }

    @Test
    void usernameMatchingIgnoresCaseAndSurroundingSpaces() {
        for (int i = 0; i < 3; i++) {
            service.recordFailure("1.1.1.1", "Admin");
        }

        assertTrue(service.secondsUntilAllowed("1.1.1.1", " admin ") > 0);
    }

    @Test
    void differentIpAddressesAreCountedSeparately() {
        for (int i = 0; i < 3; i++) {
            service.recordFailure("1.1.1.1", "admin");
        }

        assertEquals(0, service.secondsUntilAllowed("2.2.2.2", "admin"));
    }

    @Test
    void oldFailuresOutsideTheWindowAreForgotten() {
        service.recordFailure("1.1.1.1", "admin");
        service.recordFailure("1.1.1.1", "admin");
        now.addAndGet(Duration.ofMinutes(11).toMillis());
        service.recordFailure("1.1.1.1", "admin");

        assertEquals(0, service.secondsUntilAllowed("1.1.1.1", "admin"));
    }

    @Test
    void successClearsTheCounter() {
        service.recordFailure("1.1.1.1", "admin");
        service.recordFailure("1.1.1.1", "admin");
        service.recordSuccess("1.1.1.1", "admin");
        service.recordFailure("1.1.1.1", "admin");
        service.recordFailure("1.1.1.1", "admin");

        assertEquals(0, service.secondsUntilAllowed("1.1.1.1", "admin"));
    }
}
