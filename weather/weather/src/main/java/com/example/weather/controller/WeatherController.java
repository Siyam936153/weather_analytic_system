package com.example.weather.controller;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.weather.entity.WeatherData;
import com.example.weather.repository.WeatherRepository;

@RestController
@RequestMapping("/weather")
@CrossOrigin(origins="*")
public class WeatherController {
    @Autowired
    private WeatherRepository repo;
    
    @GetMapping("/all")
    public List<WeatherData> getAllTemperature(){
        return repo.findAll();

    }


    
}
