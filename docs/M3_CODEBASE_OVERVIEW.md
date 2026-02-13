# Member 3 — Backend API: Codebase Overview

## What It Is
A Node.js + Express REST API server that acts as the central backbone of the platform. It connects the web dashboard (M1) and mobile app (M2) to the database, handles authentication, manages user data, and proxies requests to the ML service (M4).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js + TypeScript |
| Database | PostgreSQL 15 (via Prisma ORM) |
| Cache | Redis 7 |
| Auth | JWT (access + refresh tokens) + bcryptjs |
| Validation | Zod |
| File Uploads | Multer |
| HTTP Client | Axios (for ML API calls) |
| Logging | Morgan + Winston |
| Testing | Jest + Supertest |
| Deployment | Docker + Docker Compose |

---

## Folder Structure

```
src/
├── config/         # Database (Prisma) and Redis connection setup
├── middleware/     # Auth, validation, error handling, file upload
├── services/       # Business logic (13 services)
├── routes/         # API route definitions (11 modules)
├── schemas/        # Zod validation schemas
├── utils/          # JWT helpers, password hashing, custom error classes
├── types/          # TypeScript type definitions
├── app.ts          # Express app setup, middleware registration
└── server.ts       # Entry point, server lifecycle, Redis init
prisma/
├── schema.prisma   # Full database schema
└── seed.ts         # Sample data seeder
```

---

## Database Models

| Model | Purpose |
|---|---|
| User, RefreshToken | Authentication and session management |
| SavedLocation, Trip, SearchHistory | Mobile app user data |
| UserPreferences, TelemetryEvent | App settings and usage analytics |
| IssueReport | Citizen-reported issues with photo uploads |
| Notification | User alerts and system events |
| Report, SystemSetting | Web dashboard admin data |
| MLPredictionCache, AuditLog | ML response caching, activity trail |

---

## API Routes

**Auth** (`/api/auth`) — signup, login, token refresh, logout

**M1 Dashboard** — KPIs, time-series charts, anomalies, map data, reports, user management, system settings

**M2 Mobile** — saved locations (CRUD + home/work shortcuts), trip history and stats, issue reports with photo upload, preferences, search history, telemetry

**ML Proxy** (`/api/ml`) — forwards pollution prediction, traffic forecasting, and route optimization requests to the FastAPI ML service (M4), with Redis caching

---

## Key Services

| Service | Responsibility |
|---|---|
| `AuthService` | Token generation, password verification, signup/login |
| `MLService` | Proxies to M4 FastAPI; caches results in Redis (pollution: 15min, traffic: 5min, routes: 10min) |
| `TripService` | Trip logging, history, CO₂ savings calculation |
| `IssueService` | Issue CRUD with photo upload handling |
| `LocationService` | Saved locations with home/work shortcuts |
| `KPIService` | Dashboard metric aggregations from database |

---

## Middleware Pipeline

1. Helmet (security headers)
2. CORS — allows M1 (`:5173`), M2 (`:19006`), local dev (`:3000`)
3. Gzip compression
4. Morgan request logging
5. Rate limiting — 100 req/min general, 5 req/15min for auth
6. JWT auth middleware (all routes except `/api/auth`)
7. Zod input validation per route
8. Multer file upload (5MB max, JPEG/PNG, 5 files)
9. Global error handler

---

## Security

- Passwords hashed with bcrypt (12 salt rounds)
- Access tokens expire in 15 minutes; refresh tokens in 7 days
- Refresh tokens stored hashed in the database with device + IP info
- SQL injection prevented by Prisma's parameterized queries
- Input sanitized via Zod schemas on every route

---

## Deployment

Docker Compose runs 3 containers together:
- `m3-backend` on port 4000
- `postgres` on port 5433
- `redis` on port 6379

Database migrations run automatically on container startup.

---

## Current State
All routes, services, middleware, and Docker configuration are implemented. Unit tests for JWT/password utilities and integration tests for auth and location routes are in place. Awaiting live integration with M1 and M2 frontends.
