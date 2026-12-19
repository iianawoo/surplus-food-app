<p align="center">
  <img src="mobile/assets/images/icon.png" width="96" alt="Yrysky logo" />
</p>

<h1 align="center">Yrysky · Ырыскы</h1>

<p align="center">
  <b>Mobile marketplace for end-of-day surplus food in Bishkek</b><br/>
  <i>«Ырыскыңды калтырба» — don't leave your food behind</i>
</p>

---

Bakeries, cafes and supermarkets in Bishkek often have good food left at closing time.
**Yrysky** lets sellers publish this surplus as discounted *transparent surprise boxes*, and lets buyers
reserve a box and pick it up with a QR code during a fixed pickup window.

This repository is the diploma project of **Aiana Kutmanova** (Computer Science, Faculty of Engineering and
Informatics, Ala-Too International University). Project type: **full-stack**.

## Screenshots

| Onboarding, login, discover | Offer, orders, profile | Seller dashboard, new box, scanner |
|---|---|---|
| ![](docs/screenshots/yrysky_preview_1.png) | ![](docs/screenshots/yrysky_preview_2.png) | ![](docs/screenshots/yrysky_preview_3.png) |

## Features

**Buyer**
- List of boxes nearby (GPS + distance), category filters, "almost gone" section, countdown to pickup
- Map with all places and prices (iOS / Android)
- Box details: guaranteed minimum value, price, pickup window, typical content, photo
- Reservation without overselling, QR code for pickup, cancellation before the cut-off time
- Order history with statuses, personal impact (boxes rescued, money saved)

**Seller**
- Store profile with location
- Publish a box: category, photo, value and price (discount hint), quantity, pickup window
- Dashboard: active boxes, reserved boxes, progress per box
- QR scanner to confirm the handover

**System**
- JWT authentication, roles `BUYER` / `SELLER` / `ADMIN`
- Concurrency-safe reservations with three interchangeable strategies (research question 1)
- Scheduled job: uncollected reservations become `NO_SHOW` and reduce the buyer's reliability score
- Payment abstraction: pay at pickup or mock online payment; pay at pickup is blocked after 2 no-shows in 30 days
- Interface in **Kyrgyz, Russian and English**

## Architecture

```mermaid
flowchart LR
    A["Mobile app<br/>React Native + Expo<br/>iOS · Android · Web"] -- "HTTPS · REST/JSON · JWT" --> B["Backend<br/>Spring Boot (Java)"]
    B -- "JPA / JDBC" --> C[("PostgreSQL")]
    B -. "PaymentProvider" .-> D["Payment<br/>(at pickup / mock online)"]
    A -. tiles .-> E["Apple Maps / Google Maps"]
```

| Layer | Technology |
|---|---|
| Mobile client | React Native, Expo SDK 58, Expo Router, TypeScript |
| Backend | Java, Spring Boot 4, Spring Security, Spring Data JPA, Flyway |
| Database | PostgreSQL 16 (Docker) |
| Auth | JWT (jjwt), BCrypt |
| Tests | JUnit 5, Spring Boot Test |

## Repository structure

```
surplus-food-app/
├── backend/                       Spring Boot REST API
│   ├── src/main/java/kg/alatoo/backend/
│   │   ├── auth/                  register, login, JWT filter
│   │   ├── user/, store/          users and stores
│   │   ├── offer/                 boxes, nearby search, photos
│   │   ├── reservation/           reservations, 3 concurrency strategies, no-show job
│   │   ├── pickup/                QR confirmation
│   │   ├── payment/               PaymentProvider and implementations
│   │   ├── config/                security, CORS
│   │   └── common/                errors and exception handler
│   └── src/main/resources/db/migration/   Flyway SQL migrations
├── mobile/                        Expo app
│   └── src/
│       ├── app/                   screens (file-based routing)
│       │   ├── (buyer)/           discover, map, orders, profile
│       │   └── (seller)/          boxes, scan, account
│       ├── components/, api/, auth/, i18n/, lib/
│       └── theme.ts
└── docker-compose.yml             PostgreSQL
```

## Getting started

### Requirements
- Java 21+ and an IDE (IntelliJ IDEA)
- Docker Desktop
- Node.js LTS
- Expo Go app on a phone (App Store / Google Play) and a free Expo account

### 1. Database
```bash
docker compose up -d
```
PostgreSQL runs on `localhost:5433`, database / user / password: `surplus`.

### 2. Backend
Run `BackendApplication` from IntelliJ, or:
```bash
cd backend
./mvnw spring-boot:run
```
The API starts on `http://localhost:8081`. Flyway creates all tables automatically.

For any non-local environment set your own secret in the `JWT_SECRET` environment variable (at least 32 characters).

### 3. Mobile app
```bash
cd mobile
npm install
npx expo login
npx expo start -c
```
- **Phone:** scan the QR code (iPhone camera or Expo Go). The phone and the laptop must be in the same Wi-Fi network.
- **Browser:** press `w` or open `http://localhost:8082`.

The app finds the backend address automatically (`mobile/src/config.ts`).
On Windows allow **Java** and **Node.js** in the firewall for private and public networks.

## API

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public | returns a JWT |
| GET | `/api/auth/me` | any | current user |
| POST / GET | `/api/stores`, `/api/stores/my` | seller | create / list own stores |
| POST | `/api/offers` | seller | publish a box |
| GET | `/api/offers/my` | seller | own boxes |
| GET | `/api/offers/nearby?lat=&lng=&radiusKm=` | any | boxes nearby, sorted by distance |
| GET | `/api/offers/{id}`, `/api/offers/{id}/photo` | any / public | box details, photo |
| POST | `/api/offers/{id}/reservations?payment=AT_PICKUP\|ONLINE` | buyer | reserve a box |
| GET | `/api/reservations/my` | buyer | order history |
| DELETE | `/api/reservations/{id}` | buyer | cancel before the cut-off |
| POST | `/api/pickups/confirm` | seller | confirm pickup by QR token |

Errors have one format: `{ "code": "SOLD_OUT", "message": "..." }` with HTTP 400 / 401 / 403 / 404 / 409.

## Concurrency experiment (RQ1)

> *Which concurrency-control strategy guarantees zero overselling with the lowest response time under high contention?*

`ConcurrentReservationTest` starts 100 buyers at the same moment for an offer with 10 boxes and runs it for each strategy:

| Strategy | Idea | Successful | Oversold |
|---|---|---|---|
| `pessimistic` | `SELECT ... FOR UPDATE` row lock | 10 | 0 |
| `optimistic` | `@Version` column + retries | 10 | 0 |
| `atomic` | `UPDATE ... WHERE quantity_left > 0` | 10 | 0 |

A `CHECK (quantity_left >= 0)` constraint and a partial unique index (one active reservation per buyer and box) protect the data on the database level.
The strategy used by the API is set in `application.yml` → `app.reservation.strategy`.

```bash
cd backend
./mvnw test -Dtest=ConcurrentReservationTest
```

## Roadmap
- Real payment provider (local wallet / card acquiring) as a new `PaymentProvider`
- In-app and push notifications
- Ratings and complaints, seller moderation and audit log
- Anti-cannibalization rules (publication time, daily limits) and simulation (RQ3)
- Load tests (k6), usability study (SUS), deployment to a server, Android build (APK)

## Use of AI tools
AI assistants (Claude by Anthropic) were used for discussing the design, generating and explaining parts of the code, and preparing documentation.
All generated code was reviewed, run and tested by the author. Prompt history is kept and available on request.

## Author
**Aiana Kutmanova** — Ala-Too International University, Bishkek, 2027
