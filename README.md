# Weather Analytic System

A full-stack weather records app. Anyone can browse weather by city; an admin can log in to add, edit and delete records.

- **Frontend:** React 19 + Vite (`react/`)
- **Backend:** Spring Boot 3.5, Spring Security (JWT), Spring Data JPA (`weather/weather/`)
- **Database:** MySQL 8

## Screenshots

| Home | Login (Admin / User tabs, password show-hide) |
|---|---|
| ![Home page](docs/screenshots/home.jpg) | ![Login page](docs/screenshots/login.jpg) |

| Admin dashboard (search, filter, sort, pagination, edit, delete) | User page (weather cards with animations) |
|---|---|
| ![Admin dashboard](docs/screenshots/admin.jpg) | ![User weather page](docs/screenshots/user.jpg) |

## Prerequisites

| Tool | Version |
|---|---|
| Java (JDK) | 17 |
| Node.js | 20+ |
| MySQL | 8.x |

## Setup

### 1. Database

Create an empty database. The backend creates the tables on first start.

```sql
CREATE DATABASE weather_db;
```

Create your admin account (use your own username and a strong password):

```sql
INSERT INTO admin_user (username, password) VALUES ('your-admin-name', 'your-strong-password');
```

> The password is stored as plain text only until the first successful login, when the backend replaces it with a BCrypt hash. Run the insert after the backend has started once, so the `admin_user` table exists.

### 2. Backend configuration

Copy the example file and fill in your MySQL password and a JWT secret:

```powershell
cd weather\weather\src\main\resources
copy application-local.properties.example application-local.properties
```

`application-local.properties` is git-ignored and loaded automatically. You can use environment variables instead (`DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`).

| Setting | Purpose | Default |
|---|---|---|
| `spring.datasource.username` / `DB_USERNAME` | MySQL user | `root` |
| `spring.datasource.password` / `DB_PASSWORD` | MySQL password | none, you must set it |
| `jwt.secret` / `JWT_SECRET` | Signs login tokens (32+ characters) | random per start, so logins end on restart |
| `jwt.expiry-minutes` | Login lifetime | `480` (8 hours) |
| `app.cors.allowed-origins` | Frontend origin allowed to call the API | `http://localhost:5173` |
| `login.max-attempts` | Failed logins allowed before the lock | `5` |
| `login.lock-minutes` | How long a locked client must wait | `15` |

### 3. Run the backend (port 8081)

```powershell
cd weather\weather
.\mvnw spring-boot:run
```

### 4. Run the frontend (port 5173)

```powershell
cd react
npm install
npm run dev
```

To point the frontend at a different backend, copy `react/.env.example` to `react/.env` and change `VITE_API_URL`.

Open http://localhost:5173.

## Using the app

- **User:** log in with the User tab (8 letters/numbers username, 5 digit password). This is only a format check, it does not call the backend.
- **Admin:** log in with the Admin tab using the account you created in `admin_user`.

Pages have their own URLs and stay logged in after a refresh (for the current browser tab):

| URL | Who can open it |
|---|---|
| `/` | Everyone (home) |
| `/login` | Logged-out visitors (logged-in users are sent on to their page) |
| `/weather` | Any logged-in user or admin |
| `/admin` | Admin only (others are redirected to `/login`) |

The admin table has a city search, a weather-type filter, sortable column headers (click to sort, click again to reverse) and pagination (5 rows per page, `PAGE_SIZE` in `react/src/pages/Admin.jsx`).

Any other URL redirects to `/`. The admin session ends when the token expires (8 hours by default), on Logout, or when the tab is closed.

## API

Base URL: `http://localhost:8081`. Errors are always JSON: `{ "message": "..." }`, and validation errors add `"errors": { "field": "message" }`.

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/login` | none | Body `{username, password}`. Returns `{token, username}`, 401 if wrong, or 429 (with a `Retry-After` header) after too many failures. |
| `GET` | `/weather` | none | List all records. |
| `GET` | `/weather/{id}` | none | One record, or 404. |
| `POST` | `/weather` | Bearer token | Create. 201 on success, 400 if invalid, 409 if that city and date already exist. |
| `PUT` | `/weather/{id}` | Bearer token | Update. Same errors as create, plus 404. |
| `DELETE` | `/weather/{id}` | Bearer token | Delete. 204 on success, 404 if missing. |

Send the token as `Authorization: Bearer <token>`.

Record fields and rules: `city` (required, max 100), `temperature` (-90 to 60), `humidity` (0 to 100), `rainfall` (0 to 2000), `date` (`YYYY-MM-DD`), `weatherType` (`SUNNY`, `RAINY`, `CLOUDY` or `WINDY`).

## Tests

```powershell
cd weather\weather
.\mvnw test
```

The backend tests use an in-memory H2 database, so they never touch your real MySQL data. They cover token handling, login (including the plain-text to BCrypt upgrade and the failed-login lock), and every weather endpoint including the security and validation rules.

### Frontend tests

```powershell
cd react
npm test
```

These use Node's built-in test runner (`node --test`), so they need no extra packages. They cover the API layer (headers, error handling, login), who-is-logged-in logic including expired tokens, the router, the toast bus, and the admin table's filter, sort and paging logic. Test files sit next to the code as `*.test.js`.

What they do not cover is how pages look and behave when clicked (React components). That needs a tool like Vitest with Testing Library, which could not be installed behind the corporate firewall.

## Continuous integration

`.github/workflows/ci.yml` runs on every push to `main` and on every pull request:

- **Backend:** `./mvnw verify` on Java 17 (all 54 tests, in-memory H2, no secrets needed).
- **Frontend:** `npm ci`, `npm run lint`, `npm test` (47 tests) and `npm run build` on Node 20.

## Project structure

```
WeatherProject/
├── react/                      React frontend
│   └── src/
│       ├── pages/              Home, Login, Admin, User screens
│       ├── components/         Toaster, ConfirmModal
│       ├── router.js           Minimal path router (navigate, usePath)
│       ├── services/api.js     All backend calls and token handling
│       ├── *.test.js           Tests, next to the code they check
│       └── utils/
│           ├── session.js      Who is logged in (ADMIN / USER / none)
│           ├── weatherTable.js Admin table filter, sort and paging logic
│           └── toastBus.js     Tiny pub/sub used by the toast system
└── weather/weather/            Spring Boot backend
    └── src/main/java/com/example/weather/
        ├── controller/         REST endpoints
        ├── service/            Business rules (duplicate check, trimming)
        ├── repository/         Database access
        ├── entity/             JPA entities and validation rules
        ├── security/           JWT service, request filter, security config
        └── exception/          One handler that turns errors into JSON
```

## Troubleshooting

- **`.\mvnw` is not recognised:** in PowerShell you must prefix local scripts with `.\`.
- **Backend fails with "Access denied for user":** `DB_PASSWORD` or `spring.datasource.password` is not set (step 2).
- **`npm install` fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`:** a firewall or proxy on your network is re-signing HTTPS traffic. Ask your IT team for its root certificate and set `NODE_EXTRA_CA_CERTS` to that file, or install from a different network. Do not turn off `strict-ssl`.
- **Logged out after restarting the backend:** set `jwt.secret` (step 2).

## Known limitations

- The User login is a format check only; reading weather data is public by design.
- Routing is a small hand-written History API router (`react/src/router.js`) because `react-router` could not be installed behind the corporate firewall. It can be swapped for `react-router` later.
- The login session lives in `sessionStorage`, so it is per browser tab and is lost when the tab is closed.
- The frontend tests cover logic only, not React components (Vitest and Testing Library could not be installed behind the firewall).
- The login limit counts failures per IP address and username, in memory. It resets when the backend restarts, and a setup with several servers would need a shared store such as Redis.
- Admin search, sort and pagination run in the browser on the full list, which is fine for hundreds of records but not for tens of thousands.
- The "one record per city per day" rule is enforced twice: by the service (clear 409 message) and by a database unique constraint `uk_weather_city_date`. If you restore an old database that already contains duplicates, remove them first or the backend will fail to start.
