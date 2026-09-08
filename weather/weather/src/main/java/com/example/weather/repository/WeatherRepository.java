package com.example.weather.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.weather.entity.WeatherData;
public interface WeatherRepository extends JpaRepository<WeatherData,Long> {
    List<WeatherData> findByConditions(String conditions);
    List<WeatherData> findByHumidity(int humidity);
    List<WeatherData> findByPressure(String pressure);
    List<WeatherData> findByTemperature(int temperature);
}
