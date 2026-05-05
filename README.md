# HMI Alarm Acknowledgement Board

An industrial-grade Human-Machine Interface for monitoring and acknowledging
plant-floor alarms. Built end-to-end as a learning project mirroring real
SCADA / DCS alarm-management workflows.

> **Stack:**
> **Backend:** Spring Boot 3.3 · Java 21 · Maven 3.9.x · Spring Data JPA / **Hibernate** · H2 · Spring Security · JWT (jjwt)
> **Frontend:** Angular 18 (standalone components, signals, reactive forms, new control-flow syntax) · Custom SVG charting · No third-party UI kit

---

## Features

### Backend (Week 1 spec)

- **Tables** — `alarms(code, message, severity)`, `alarm_events(alarm_id, ts, state)`, `users(username, email, password, role)` (Hibernate-mapped via JPA)
- **APIs** — full CRUD for alarms and events; `GET /api/alarms` with pagination, severity filter, sort
- **Queries** — alarms by severity; active vs acknowledged vs cleared counts via `/api/alarms/stats`
- **Console** — `AlarmGeneratorService` raises/clears a random alarm every 15 seconds (configurable)
- **OOP** — `AlarmService.raise()` / `acknowledge()` / `clear()` write immutable `AlarmEvent` rows (event-sourced state)

### Frontend (Week 2 spec)

- **Components** — `AlarmListComponent`, `SeverityLegendComponent`, `AckButtonComponent` (in `src/app/components/`)
- **Filters** — by severity (chips above the table)
- **Chart** — custom SVG donut showing % active vs acknowledged vs cleared
- **Fixes baked in** — consistent severity-badge colors driven by CSS class; Angular `track a.id` for stable list reconciliation; real-time polling pauses on tab hidden

### Additional

- **Auth** — sign up (Admin/Operator), sign in, sign out — JWT, BCrypt, 24-hour tokens
- **Roles** — Admin can view/add/delete; Operator can view/add/acknowledge
- **Pagination** — server-driven (Spring Data `Page<T>`), with smart page-number control
- **Validation** — Bean Validation on the server, mirrored client-side via Angular Reactive Forms with field-level errors
- **Real-time polling** — board refreshes every 10 s
- **Cross-tab session** — sign out in one tab signs out in all

---

## Prerequisites

- **JDK 21** (`java -version` should report 21)
- **Maven 3.9.x** (the project is verified on **3.9.11**)
- **Node.js 18+** and **npm**

---

## Run the backend

```bash
cd backend
mvn clean spring-boot:run
```

The API starts on **http://localhost:8080**. On first boot it seeds:

| Role     | Username   | Password      |
|----------|------------|---------------|
| Admin    | `admin`    | `admin123`    |
| Operator | `operator` | `operator123` |

It also seeds a dozen realistic plant alarms and starts the random event generator.

H2 console is available at **http://localhost:8080/h2-console** — JDBC URL `jdbc:h2:mem:hmidb`, user `sa`, no password.

### Run the backend tests

```bash
cd backend
mvn test
```

### Build a runnable jar

```bash
cd backend
mvn clean package
java -jar target/hmi-alarm-backend-1.0.0.jar
```

---

## Run the frontend

In a **second terminal**:

```bash
cd frontend
npm install
npm start
```

The UI starts on **http://localhost:4200** with the proxy forwarding `/api/**` to the backend at `:8080`.

When the app opens it routes you to `/login`. Use the tabs in the auth card to switch between **Sign in** and **Sign up**. After authenticating you land on the dashboard.

### Production build

```bash
cd frontend
npm run build
# Output is in dist/hmi-alarm-frontend/. Serve it from any static host or behind a reverse proxy.
```

---

## API Reference

All routes are under `/api`. Routes other than `/api/auth/**` and `/api/health` require `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint            | Body                                              | Description     |
|--------|---------------------|---------------------------------------------------|-----------------|
| POST   | `/api/auth/signup`  | `{username, email, password, role}`               | Create account  |
| POST   | `/api/auth/signin`  | `{username, password}`                            | Login → JWT     |
| POST   | `/api/auth/signout` | —                                                 | Clears context  |

### Alarms

| Method | Endpoint                | Role                | Description                                      |
|--------|-------------------------|---------------------|--------------------------------------------------|
| GET    | `/api/alarms`           | any auth user       | Paginated list. Params: `page,size,sortBy,sortDir,severity` |
| GET    | `/api/alarms/{id}`      | any auth user       | One alarm                                        |
| GET    | `/api/alarms/stats`     | any auth user       | Stats for the donut chart                        |
| POST   | `/api/alarms`           | Admin / Operator    | Create alarm                                     |
| PUT    | `/api/alarms/{id}`      | Admin / Operator    | Update alarm                                     |
| DELETE | `/api/alarms/{id}`      | **Admin only**      | Delete alarm                                     |

### Events

| Method | Endpoint                                | Role             | Description                  |
|--------|-----------------------------------------|------------------|------------------------------|
| GET    | `/api/events`                           | any auth user    | Paginated. Params: `page,size,state` |
| POST   | `/api/events`                           | Admin / Operator | Raise/clear/ack via `state`  |
| POST   | `/api/events/acknowledge/{alarmId}`     | Admin / Operator | Convenience ack endpoint     |
| DELETE | `/api/events/{id}`                      | **Admin only**   | Delete event                 |

---

## Configuration

`backend/src/main/resources/application.yml`:

```yaml
jwt:
  secret: <Base64-encoded HMAC-SHA-256 key, ≥32 bytes>
  expiration-ms: 86400000   # 24h
  issuer: hmi-alarm-board

alarm:
  generator:
    enabled: true
    interval-ms: 15000
```

> **Production note:** the seeded JWT secret in `application.yml` is for development only.
> Override via the `JWT_SECRET` environment variable before deploying.

---

## Project layout

```
hmi-alarm-system/
├── backend/                     # Spring Boot + Hibernate
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/hmi/alarm/
│       │   ├── HmiAlarmApplication.java
│       │   ├── config/        SecurityConfig, DataSeeder
│       │   ├── controller/    AuthController, AlarmController, AlarmEventController, HealthController
│       │   ├── dto/           Request/response DTOs
│       │   ├── entity/        User, Alarm, AlarmEvent + enums (Role, Severity, AlarmState)
│       │   ├── exception/     GlobalExceptionHandler + custom exceptions
│       │   ├── repository/    Spring Data JPA repos (Hibernate is the JPA provider)
│       │   ├── security/      JwtUtil, JwtAuthenticationFilter, UserDetailsImpl
│       │   └── service/       AlarmService (raise/ack/clear), AlarmEventService, AuthService, AlarmGeneratorService
│       └── resources/application.yml
└── frontend/                    # Angular 17
    ├── angular.json
    ├── package.json
    ├── proxy.conf.json
    ├── tsconfig*.json
    └── src/
        ├── index.html
        ├── main.ts
        ├── styles.css
        └── app/
            ├── app.component.ts
            ├── app.config.ts
            ├── app.routes.ts
            ├── core/
            │   ├── auth.service.ts       # signal-based session state
            │   ├── auth.guard.ts         # authGuard, guestGuard
            │   ├── jwt.interceptor.ts    # adds Authorization, handles 401
            │   ├── alarm.service.ts      # AlarmService + EventService
            │   └── toast.service.ts
            ├── models/types.ts
            ├── pages/
            │   ├── login/login.component.ts
            │   ├── signup/signup.component.ts
            │   └── dashboard/dashboard.component.ts
            └── components/
                ├── alarm-list/
                ├── severity-legend/
                ├── ack-button/
                ├── donut-chart/
                ├── pager/
                ├── add-alarm-modal/
                └── toast-stack/
```

---

## Quick smoke test

1. Start both backend and frontend.
2. Open http://localhost:4200 → you'll be redirected to `/login`.
3. Click the **Sign up** tab to create an account, OR sign in with seeded `admin / admin123`.
4. Watch alarms tick by every ~15 s as the generator runs.
5. Click **ACK** on an active alarm → state flips to `ACKNOWLEDGED`, the donut updates within 10 s.
6. Filter by `CRITICAL` → list narrows; counts in the chips reflect server stats.
7. Click **+ New alarm** → add `TEST_001 / Manual test alarm / LOW` → appears at the top.
8. Sign out via the top-right button → redirected back to the auth screen.
9. Sign in as `operator / operator123`. Notice **no delete buttons** appear (admin-only).
10. As operator, attempt `DELETE /api/alarms/1` directly with curl — expect `403 Forbidden`.

---

## Known constraints / next steps

- H2 in-memory storage resets on each restart. Swap to Postgres in `application.yml` with the standard datasource properties.
- Polling is the simplest real-time mechanism; for higher fanout, swap to WebSockets / SSE later.
- JWT signout is stateless; if you need server-side revocation, add a Redis-backed token blacklist.
