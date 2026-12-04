package com.example.weather.service;

import java.util.List;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.weather.entity.WeatherData;
import com.example.weather.repository.WeatherRepository;

@Service
public class WeatherService {

    @Autowired
    private WeatherRepository repository;

    public List<WeatherData> getAll() {
        return repository.findAll();
    }

    public WeatherData getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Weather record not found: " + id));
    }

    public WeatherData create(WeatherData data) {
        String city = data.getCity().trim();
        rejectIfDuplicate(city, data);

        data.setId(null);
        data.setCity(city);
        return repository.save(data);
    }

    public WeatherData update(Long id, WeatherData data) {
        WeatherData existing = getById(id);
        String city = data.getCity().trim();

        boolean sameCityAndDate = existing.getCity() != null
                && existing.getCity().equalsIgnoreCase(city)
                && Objects.equals(existing.getDate(), data.getDate());
        if (!sameCityAndDate) {
            rejectIfDuplicate(city, data);
        }

        existing.setCity(city);
        existing.setTemperature(data.getTemperature());
        existing.setHumidity(data.getHumidity());
        existing.setRainfall(data.getRainfall());
        existing.setDate(data.getDate());
        existing.setWeatherType(data.getWeatherType());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Weather record not found: " + id);
        }
        repository.deleteById(id);
    }

    private void rejectIfDuplicate(String city, WeatherData data) {
        if (repository.existsByCityIgnoreCaseAndDate(city, data.getDate())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "A record for " + city + " on " + data.getDate() + " already exists");
        }
    }
}
