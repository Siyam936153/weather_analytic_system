package com.example.weather.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.weather.entity.WeatherData;
import com.example.weather.repository.WeatherRepository;

@ExtendWith(MockitoExtension.class)
class WeatherServiceTest {

    private static final LocalDate DAY = LocalDate.of(2026, 1, 15);

    @Mock
    private WeatherRepository repository;

    @InjectMocks
    private WeatherService service;

    private WeatherData record(String city, LocalDate date) {
        WeatherData data = new WeatherData();
        data.setCity(city);
        data.setDate(date);
        data.setTemperature(25.0);
        data.setHumidity(60);
        data.setRainfall(1.0);
        data.setWeatherType("SUNNY");
        return data;
    }

    private ResponseStatusException assertStatus(HttpStatus expected, Runnable action) {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, action::run);
        assertEquals(expected, ex.getStatusCode());
        return ex;
    }

    @Test
    void createTrimsCityAndSaves() {
        when(repository.existsByCityIgnoreCaseAndDate("Chennai", DAY)).thenReturn(false);
        when(repository.save(any(WeatherData.class))).thenAnswer(inv -> inv.getArgument(0));

        WeatherData saved = service.create(record("  Chennai  ", DAY));

        assertEquals("Chennai", saved.getCity());
    }

    @Test
    void createIgnoresAClientSuppliedId() {
        WeatherData input = record("Chennai", DAY);
        input.setId(99L);
        when(repository.save(any(WeatherData.class))).thenAnswer(inv -> inv.getArgument(0));

        WeatherData saved = service.create(input);

        assertEquals(null, saved.getId());
    }

    @Test
    void createRejectsDuplicateCityAndDate() {
        when(repository.existsByCityIgnoreCaseAndDate("Chennai", DAY)).thenReturn(true);

        assertStatus(HttpStatus.CONFLICT, () -> service.create(record("Chennai", DAY)));

        verify(repository, never()).save(any());
    }

    @Test
    void updateWithUnchangedCityAndDateSkipsDuplicateCheck() {
        WeatherData existing = record("Chennai", DAY);
        when(repository.findById(3L)).thenReturn(Optional.of(existing));
        when(repository.save(any(WeatherData.class))).thenAnswer(inv -> inv.getArgument(0));
        WeatherData changes = record("chennai", DAY);
        changes.setTemperature(31.0);

        WeatherData saved = service.update(3L, changes);

        assertEquals(31.0, saved.getTemperature());
        verify(repository, never()).existsByCityIgnoreCaseAndDate(anyString(), any());
    }

    @Test
    void updateToAnotherRecordsCityAndDateIsRejected() {
        when(repository.findById(3L)).thenReturn(Optional.of(record("Chennai", DAY)));
        LocalDate taken = DAY.plusDays(1);
        when(repository.existsByCityIgnoreCaseAndDate("Chennai", taken)).thenReturn(true);

        assertStatus(HttpStatus.CONFLICT, () -> service.update(3L, record("Chennai", taken)));

        verify(repository, never()).save(any());
    }

    @Test
    void updateMissingRecordIsNotFound() {
        when(repository.findById(42L)).thenReturn(Optional.empty());

        assertStatus(HttpStatus.NOT_FOUND, () -> service.update(42L, record("Chennai", DAY)));
    }

    @Test
    void deleteMissingRecordIsNotFound() {
        when(repository.existsById(42L)).thenReturn(false);

        assertStatus(HttpStatus.NOT_FOUND, () -> service.delete(42L));

        verify(repository, never()).deleteById(any());
    }

    @Test
    void deleteExistingRecordRemovesIt() {
        when(repository.existsById(7L)).thenReturn(true);

        service.delete(7L);

        verify(repository).deleteById(7L);
    }
}
