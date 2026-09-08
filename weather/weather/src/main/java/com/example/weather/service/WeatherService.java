package com.example.weather.service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import com.example.weather.entity.WeatherData;
import com.example.weather.repository.WeatherRepository;
import jakarta.annotation.PostConstruct;

@Component
public class WeatherService {
    @Autowired
    private WeatherRepository repository;

    @PostConstruct
    public void loadCsv() throws Exception{
        System.out.println("CSV Loading Started");
        BufferedReader br=new BufferedReader(new InputStreamReader
        (new ClassPathResource("testset.csv").getInputStream()));
        String line;
        br.readLine();
        while((line=br.readLine())!=null){
            String[] data=line.split(",");
            
            try{
                WeatherData d=new WeatherData();
                 d.setConditions(data[0]);
                d.setDatetime(LocalDateTime.parse(data[1], DateTimeFormatter.ofPattern("yyyyMMdd-HH:mm")));
                d.setDewptm(data[2].isEmpty()?0:Integer.parseInt(data[2]));
                d.setFog(data[3].isEmpty()?0:Integer.parseInt(data[3]));
                d.setHail(data[4].isEmpty()?0:Integer.parseInt(data[4]));
                d.setHeat(data[5].isEmpty()?0:Integer.parseInt(data[5]));
                d.setHumidity(data[6].isEmpty()?0:Integer.parseInt(data[6]));
                d.setPrecipm( data[7].isEmpty()?0:Integer.parseInt(data[7]));
                d.setPressure(data[8]);
                d.setRain(data[9].isEmpty()?0:Integer.parseInt(data[9]));
                d.setSnow(data[10].isEmpty()?0:Integer.parseInt(data[10]));
                d.setTemperature(data[11].isEmpty()?0:Integer.parseInt(data[11]));
                d.setThunder(data[12].isEmpty()?0:Integer.parseInt(data[12]));
                d.setTornado(data[13].isEmpty()?0:Integer.parseInt(data[13]));
                d.setVism(data[14].isEmpty()?0:Integer.parseInt(data[14]));
                d.setWdird(data[15].isEmpty()?0:Integer.parseInt(data[15]));
                d.setWdire(data[16]);
                d.setWgustm(data[17].isEmpty()?0:Integer.parseInt(data[17]));
                d.setWindchill(data[18].isEmpty()?0:Integer.parseInt(data[18]));
                d.setWspdm(data[19].isEmpty()?0:Integer.parseInt(data[19]));
                repository.save(d);
            }
                catch(Exception e){
                    System.out.println("weather data:"+line);
                }
            }
        }
    }


