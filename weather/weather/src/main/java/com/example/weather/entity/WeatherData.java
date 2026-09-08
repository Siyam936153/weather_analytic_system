package com.example.weather.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="weather")
public class WeatherData {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    private LocalDateTime datetime;
    private String conditions;
    private Integer dewptm;
    private Integer fog;
    private Integer hail;
    private Integer heat;
    private Integer humidity;
    private Integer precipm;
    private String pressure;
    private Integer rain;
    private Integer snow;
    private Integer temperature;
    private Integer thunder;
    private Integer tornado;
    private double vism;
    private Integer wdird;
    private String wdire;
    private Integer wgustm;
    private Integer windchill;
    private double wspdm;
    public WeatherData(){
    }
    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public LocalDateTime getDatetime() {
        return datetime;
    }
    public void setDatetime(LocalDateTime data) {
        this.datetime = data;
    }
    public String getConditions() {
        return conditions;
    }
    public void setConditions(String conditions) {
        this.conditions = conditions;
    }
    public int getDewptm() {
        return dewptm;
    }
    public void setDewptm(int data) {
        this.dewptm = data;
    }
    public int getFog() {
        return fog;
    }
    public void setFog(int fog) {
        this.fog = fog;
    }
    public int getHail() {
        return hail;
    }
    public void setHail(int hail) {
        this.hail = hail;
    }
    public int getHeat() {
        return heat;
    }
    public void setHeat(int heat) {
        this.heat = heat;
    }
    public int getHumidity() {
        return humidity;
    }
    public void setHumidity(int humidity) {
        this.humidity = humidity;
    }
    public int getPrecipm() {
        return precipm;
    }
    public void setPrecipm(int precipm) {
        this.precipm = precipm;
    }
    public String getPressure() {
        return pressure;
    }
    public void setPressure(String pressure) {
        this.pressure = pressure;
    }
    public int getRain() {
        return rain;
    }
    public void setRain(int rain) {
        this.rain = rain;
    }
    public int getSnow() {
        return snow;
    }
    public void setSnow(int snow) {
        this.snow = snow;
    }
    public int getTemp() {
        return temperature;
    }
    public void setTemp(int temperature) {
        this.temperature = temperature;
    }
    public int getThunder() {
        return thunder;
    }
    public void setThunder(int thunder) {
        this.thunder = thunder;
    }
    public int getTornado() {
        return tornado;
    }
    public void setTornado(int tornado) {
        this.tornado = tornado;
    }
    public double getVism() {
        return vism;
    }
    public void setVism(double vism) {
        this.vism = vism;
    }
    public int getWdird() {
        return wdird;
    }
    public void setWdird(int wdird) {
        this.wdird = wdird;
    }
    public String getWdire() {
        return wdire;
    }
    public void setWdire(String wdire) {
        this.wdire = wdire;
    }
    public int getWgustm() {
        return wgustm;
    }
    public void setWgustm(int wgustm) {
        this.wgustm = wgustm;
    }
    public int getWindchill() {
        return windchill;
    }
    public void setWindchill(int windchill) {
        this.windchill = windchill;
    }
    public double getWspdm() {
        return wspdm;
    }
    public void setWspdm(double wspdm) {
        this.wspdm = wspdm;
    }
    public WeatherData(Long id, LocalDateTime datetime, String conditions, int dewptm, int fog, int hail, int heat,
            int humidity, int precipm, String pressure, int rain, int snow, int temp, int thunder, int tornado,
            double vism, int wdird, String wdire, int wgustm, int windchill, double wspdm, int temperature) {
        this.id = id;
        this.datetime = datetime;
        this.conditions = conditions;
        this.dewptm = dewptm;
        this.fog = fog;
        this.hail = hail;
        this.heat = heat;
        this.humidity = humidity;
        this.precipm = precipm;
        this.pressure = pressure;
        this.rain = rain;
        this.snow = snow;
        this.temperature = temperature;
        this.thunder = thunder;
        this.tornado = tornado;
        this.vism = vism;
        this.wdird = wdird;
        this.wdire = wdire;
        this.wgustm = wgustm;
        this.windchill = windchill;
        this.wspdm = wspdm;
    }
    public void setDatetime(int i) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'setDatetime'");
    }
    public void setTemperature(int i) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'setTemperature'");
    }
    
}
