package com.example.weather.repository;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.example.weather.entity.WeatherData;
import com.example.weather.exception.GlobalExceptionHandler;

/** The database itself must refuse two records for the same city and date. */
@SpringBootTest
class WeatherUniqueConstraintTest {

    @Autowired
    private WeatherRepository repository;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
    }

    private WeatherData record(String city, LocalDate date) {
        WeatherData w = new WeatherData();
        w.setCity(city);
        w.setTemperature(30.0);
        w.setHumidity(50);
        w.setRainfall(0.0);
        w.setDate(date);
        w.setWeatherType("SUNNY");
        return w;
    }

    @Test
    void sameCityAndDateIsRejectedByTheDatabase() {
        repository.saveAndFlush(record("Chennai", LocalDate.of(2026, 1, 1)));

        assertThrows(DataIntegrityViolationException.class,
                () -> repository.saveAndFlush(record("Chennai", LocalDate.of(2026, 1, 1))));
    }

    @Test
    void sameCityOnADifferentDateIsAllowed() {
        repository.saveAndFlush(record("Chennai", LocalDate.of(2026, 1, 1)));

        assertDoesNotThrow(() -> repository.saveAndFlush(record("Chennai", LocalDate.of(2026, 1, 2))));
    }

    @Test
    void sameDateInADifferentCityIsAllowed() {
        repository.saveAndFlush(record("Chennai", LocalDate.of(2026, 1, 1)));

        assertDoesNotThrow(() -> repository.saveAndFlush(record("Madurai", LocalDate.of(2026, 1, 1))));
    }

    @Test
    void aConstraintViolationBecomesAConflictResponse() {
        ResponseEntity<?> response = new GlobalExceptionHandler()
                .handleIntegrity(new DataIntegrityViolationException("duplicate"));

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
    }
}
