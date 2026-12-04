package com.example.weather.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.weather.entity.WeatherData;

public interface WeatherRepository extends JpaRepository<WeatherData, Long> {
    List<WeatherData> findByCityIgnoreCase(String city);

    boolean existsByCityIgnoreCaseAndDate(String city, LocalDate date);
}
