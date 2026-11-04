# Weather Analytics System

A full-stack weather analytics application built with **React.js** and **Spring Boot**. The backend loads a historical weather dataset (about 100,000 hourly records) into a MySQL database and exposes it through a REST API. The React frontend lets users log in as an **Admin** or a **User** and view weather data.

## Screenshots
![Home](screenshots/home.png)
![User view](screenshots/user.png)
![Admin view](screenshots/admin.png)

## Features
- REST API built with Spring Boot and Spring Data JPA
- Loads a weather dataset (`testset.csv`) into MySQL automatically on startup
- Weather fields include temperature, humidity, pressure, dew point, wind speed and direction, visibility, and rain, fog, hail, snow and thunder indicators
- Role-based frontend with separate **Admin** and **User** pages
- User page: search weather by city name
- Admin page: view and manage weather records (add and edit form)
- Animated weather visuals and a responsive UI
- CORS enabled so the React app can call the API

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), JavaScript, HTML, CSS |
| Backend | Java 17, Spring Boot, Spring Data JPA, REST APIs |
| Database | MySQL |
| Build tools | Maven, npm |

## Project Structure
```
weather_analytic_system/
├── src/                      # React frontend
│   ├── pages/                # Home, Login, Admin, User, WeatherAnimation
│   └── services/api.js       # API calls
└── weather/weather/          # Spring Boot backend
    └── src/main/
        ├── java/com/example/weather/
        │   ├── controller/   # REST controller
        │   ├── entity/       # WeatherData entity
        │   ├── repository/   # JPA repository
        │   └── service/      # CSV loader service
        └── resources/        # application.properties, testset.csv
```

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/weather/all` | Returns all weather records |

## How to Run Locally

### Prerequisites
Java 17, Maven, Node.js, MySQL

### 1. Database
```sql
CREATE DATABASE weatherdb;
```

### 2. Backend
```bash
cd weather/weather
# set your MySQL username and password in src/main/resources/application.properties
./mvnw spring-boot:run
```
The API runs on `http://localhost:8082`.

### 3. Frontend
```bash
npm install
npm run dev
```

## What I Learned
- Building a REST API with Spring Boot and JPA
- Importing a large CSV dataset into a relational database
- Connecting a React frontend to a Spring Boot backend
- Designing role-based screens (Admin and User)

## Author
**Siyamala S**
[LinkedIn](https://www.linkedin.com/in/siyamala-srinivasan) | siyamalasrinivasan22@gmail.com
