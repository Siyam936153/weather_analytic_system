package com.example.weather.security;

import java.time.Duration;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.LongSupplier;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Slows down password guessing. After {@code maxAttempts} failed logins for the same
 * client (IP address + username) the client is blocked for {@code lockMinutes}.
 *
 * The counters live in memory, so they reset when the backend restarts. That is fine for a
 * single-server app; a multi-server setup would need a shared store such as Redis.
 */
@Service
public class LoginAttemptService {

    private static final class Entry {
        int failures;
        long windowStartMillis;
        long lockedUntilMillis;
    }

    private final Map<String, Entry> entries = new ConcurrentHashMap<>();
    private final int maxAttempts;
    private final long windowMillis;
    private final long lockMillis;
    private final LongSupplier clock;

    @Autowired
    public LoginAttemptService(
            @Value("${login.max-attempts:5}") int maxAttempts,
            @Value("${login.lock-minutes:15}") long lockMinutes) {
        this(maxAttempts, Duration.ofMinutes(lockMinutes), System::currentTimeMillis);
    }

    // Visible for tests: lets them move the clock forward instead of waiting.
    LoginAttemptService(int maxAttempts, Duration lockDuration, LongSupplier clock) {
        this.maxAttempts = maxAttempts;
        this.windowMillis = lockDuration.toMillis();
        this.lockMillis = lockDuration.toMillis();
        this.clock = clock;
    }

    private static String key(String clientIp, String username) {
        return clientIp + "|" + (username == null ? "" : username.trim().toLowerCase(Locale.ROOT));
    }

    /** Seconds the client must still wait, or 0 if it may try to log in. */
    public long secondsUntilAllowed(String clientIp, String username) {
        Entry entry = entries.get(key(clientIp, username));
        if (entry == null) {
            return 0;
        }
        synchronized (entry) {
            long remaining = entry.lockedUntilMillis - clock.getAsLong();
            return remaining > 0 ? (remaining + 999) / 1000 : 0;
        }
    }

    public void recordFailure(String clientIp, String username) {
        long now = clock.getAsLong();
        evictExpired(now);
        Entry entry = entries.computeIfAbsent(key(clientIp, username), k -> new Entry());
        synchronized (entry) {
            if (now - entry.windowStartMillis > windowMillis) {
                entry.failures = 0;
                entry.windowStartMillis = now;
            }
            entry.failures++;
            if (entry.failures >= maxAttempts) {
                entry.lockedUntilMillis = now + lockMillis;
                entry.failures = 0;
                entry.windowStartMillis = now;
            }
        }
    }

    public void recordSuccess(String clientIp, String username) {
        entries.remove(key(clientIp, username));
    }

    // Keeps the map from growing forever when someone tries many different usernames.
    private void evictExpired(long now) {
        if (entries.size() < 1000) {
            return;
        }
        entries.entrySet().removeIf(e -> {
            Entry v = e.getValue();
            synchronized (v) {
                return v.lockedUntilMillis <= now && now - v.windowStartMillis > windowMillis;
            }
        });
    }

    /** Visible for tests. */
    public void reset() {
        entries.clear();
    }
}
