package com.example.weather.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.example.weather.repository.WeatherRepository;
import com.example.weather.security.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class WeatherControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private WeatherRepository repository;

    @Autowired
    private JwtService jwtService;

    private String bearer;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
        bearer = "Bearer " + jwtService.generateToken("admin123");
    }

    private static String body(String city, String date) {
        return """
                {"city":"%s","temperature":25.5,"humidity":60,"rainfall":1.5,"date":"%s","weatherType":"SUNNY"}
                """.formatted(city, date);
    }

    private MockHttpServletRequestBuilder authed(MockHttpServletRequestBuilder request, String json) {
        return request.header("Authorization", bearer).contentType(MediaType.APPLICATION_JSON).content(json);
    }

    private long createRecord(String city, String date) throws Exception {
        String response = mockMvc.perform(authed(post("/weather"), body(city, date)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return Long.parseLong(response.replaceAll(".*\"id\":(\\d+).*", "$1"));
    }

    // ---- security ----

    @Test
    void readingIsPublic() throws Exception {
        mockMvc.perform(get("/weather")).andExpect(status().isOk());
    }

    @Test
    void creatingWithoutTokenIsUnauthorized() throws Exception {
        mockMvc.perform(post("/weather").contentType(MediaType.APPLICATION_JSON).content(body("Chennai", "2026-01-15")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void updatingWithoutTokenIsUnauthorized() throws Exception {
        mockMvc.perform(put("/weather/1").contentType(MediaType.APPLICATION_JSON).content(body("Chennai", "2026-01-15")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void deletingWithoutTokenIsUnauthorized() throws Exception {
        mockMvc.perform(delete("/weather/1")).andExpect(status().isUnauthorized());
    }

    @Test
    void garbageTokenIsUnauthorized() throws Exception {
        mockMvc.perform(post("/weather").header("Authorization", "Bearer abc.def.ghi")
                .contentType(MediaType.APPLICATION_JSON).content(body("Chennai", "2026-01-15")))
                .andExpect(status().isUnauthorized());
    }

    // ---- create / validation ----

    @Test
    void validCreateReturns201WithGeneratedId() throws Exception {
        mockMvc.perform(authed(post("/weather"), body("Chennai", "2026-01-15")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.city").value("Chennai"))
                .andExpect(jsonPath("$.weatherType").value("SUNNY"));
    }

    @Test
    void outOfRangeValuesAreRejectedWithFieldErrors() throws Exception {
        String json = """
                {"city":"  ","temperature":99,"humidity":150,"rainfall":-1,"date":"2026-01-15","weatherType":"FOGGY"}
                """;

        mockMvc.perform(authed(post("/weather"), json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.city").exists())
                .andExpect(jsonPath("$.errors.temperature").exists())
                .andExpect(jsonPath("$.errors.humidity").exists())
                .andExpect(jsonPath("$.errors.rainfall").exists())
                .andExpect(jsonPath("$.errors.weatherType").exists());
    }

    @Test
    void missingFieldsAreRejectedInsteadOfDefaultingToZero() throws Exception {
        mockMvc.perform(authed(post("/weather"), "{\"city\":\"Chennai\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.humidity").value("Humidity is required"))
                .andExpect(jsonPath("$.errors.temperature").value("Temperature is required"))
                .andExpect(jsonPath("$.errors.date").value("Date is required"));
    }

    @Test
    void malformedJsonIsABadRequest() throws Exception {
        mockMvc.perform(authed(post("/weather"), "{bad json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed or invalid request body"));
    }

    @Test
    void duplicateCityAndDateIsAConflictRegardlessOfCase() throws Exception {
        createRecord("Chennai", "2026-01-15");

        mockMvc.perform(authed(post("/weather"), body("chennai", "2026-01-15")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("A record for chennai on 2026-01-15 already exists"));
    }

    @Test
    void sameCityOnADifferentDateIsAllowed() throws Exception {
        createRecord("Chennai", "2026-01-15");
        createRecord("Chennai", "2026-01-16");
    }

    // ---- read / update / delete ----

    @Test
    void createdRecordCanBeFetchedById() throws Exception {
        long id = createRecord("Madurai", "2026-02-01");

        mockMvc.perform(get("/weather/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.city").value("Madurai"));
    }

    @Test
    void nonNumericIdIsABadRequest() throws Exception {
        mockMvc.perform(get("/weather/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid value for 'id'"));
    }

    @Test
    void updateChangesTheRecord() throws Exception {
        long id = createRecord("Salem", "2026-03-01");
        String changed = """
                {"city":"Salem","temperature":30,"humidity":40,"rainfall":0,"date":"2026-03-01","weatherType":"WINDY"}
                """;

        mockMvc.perform(authed(put("/weather/" + id), changed))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weatherType").value("WINDY"))
                .andExpect(jsonPath("$.humidity").value(40));
    }

    @Test
    void updatingAMissingRecordIsNotFound() throws Exception {
        mockMvc.perform(authed(put("/weather/9999"), body("Nowhere", "2026-01-15")))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Weather record not found: 9999"));
    }

    @Test
    void deleteRemovesTheRecord() throws Exception {
        long id = createRecord("Namakkal", "2026-04-01");

        mockMvc.perform(delete("/weather/" + id).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/weather/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void deletingAMissingRecordIsNotFound() throws Exception {
        mockMvc.perform(delete("/weather/9999").header("Authorization", bearer))
                .andExpect(status().isNotFound());
    }
}
