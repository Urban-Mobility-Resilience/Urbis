# Urban Mobility & Environmental Resilience Platform

An AI-powered smart city platform for Bangalore that predicts air pollution, forecasts traffic, and recommends eco-friendly routes. Built as a DSU Major Project by a team of 4.

---

## Project Structure

```
Major Project Pseudo/
├── member-1-website/       # React web dashboard (admin mission control)
├── member-2-mobile-app/    # React Native mobile app (citizen-facing)
├── member-3-backend/       # Node.js REST API (central backend)
├── member-4-ML/            # FastAPI ML service (AI/ML engine)
└── docs/                   # Architecture diagrams, presentations, overviews
```

---

## Members & Components

| Member | Component | Tech Stack |
|---|---|---|
| M1 | Web Dashboard | React 18, Vite, Leaflet, Recharts, Framer Motion |
| M2 | Mobile App | React Native, Expo SDK 54, React Navigation, OSRM |
| M3 | Backend API | Node.js, Express, TypeScript, PostgreSQL, Redis, Prisma |
| M4 | ML Service | Python, FastAPI, XGBoost, PyTorch (LSTM), A* Routing |

---

## System Architecture

The platform is split into four independent services that communicate over HTTP:

```
Web Dashboard (M1) ─────┐
                         ├──► Backend API (M3, port 4000) ──► ML Service (M4, port 8000)
Mobile App (M2) ────────┘          │
                                   ▼
                           PostgreSQL + Redis
```

- **M1** (Web Dashboard) — Admin-facing analytics and monitoring interface. Displays real-time KPIs, traffic heatmaps, AQI trends, and system health. Consumes M3 API.
- **M2** (Mobile App) — Citizen-facing app for commute planning, transit tracking, environmental monitoring, and issue reporting. Consumes M3 API.
- **M3** (Backend) — Central REST API. Handles authentication, user data, trip logging, issue reports, and proxies ML requests to M4 with Redis caching.
- **M4** (ML Service) — FastAPI microservice exposing three AI endpoints: pollution prediction (XGBoost), traffic forecasting (LSTM), and route optimization (A*).

---

## ML Models

| Model | Algorithm | Accuracy | Output |
|---|---|---|---|
| Pollution Prediction | XGBoost Regressor | R² = 0.936 | PM2.5 (µg/m³) + India NAAQS health status |
| Traffic Forecasting | 2-Layer LSTM (PyTorch) | R² = 0.66 (flow) | Flow (veh/h), Speed (km/h), Congestion level — 15 min ahead |
| Route Optimization | Multi-objective A* | — | Fastest / Cleanest / Balanced routes with CO₂ and eco score |

---

## Key Features

- Real-time PM2.5 prediction with health classification (India NAAQS)
- 15-minute traffic congestion forecasting using deep learning
- Eco-friendly route planning with CO₂ estimation
- Multi-modal transit support (Metro, Bus, Auto, Bike, EV)
- Citizen issue reporting with photo upload
- Admin KPI dashboard with time-series analytics
- JWT authentication with refresh token rotation
- Dockerised deployment for all backend services

---

## Data Sources

| Source | Data |
|---|---|
| Open-Meteo API | Weather (temperature, humidity, wind, pressure) |
| OpenAQ / CPCB | PM2.5 air quality readings |
| OpenStreetMap (OSM) | Road network graph (154,470 nodes, 392,378 edges) |
| OpenWeatherMap | AQI and pollution data for mobile app |
| User-generated | Trip logs, saved locations, issue reports |

---

## Running the Project

### ML Service (M4)
```bash
cd member-4-ML
pip install -r requirements.txt
uvicorn src.api.main:app --host 0.0.0.0 --port 8000
```

### Backend API (M3)
```bash
cd member-3-backend
docker-compose up        # starts backend + postgres + redis
# or manually:
npm install
npm run prisma:migrate
npm run dev              # runs on port 4000
```

### Web Dashboard (M1)
```bash
cd member-1-website
npm install
npm run dev              # runs on port 5173
```

### Mobile App (M2)
```bash
cd member-2-mobile-app
npm install
npx expo start
```

---

## Docs

All documentation is in the `docs/` folder:

- `architecture_diagram.svg` — Full system architecture
- `ml_architecture_diagram.svg` — ML service architecture
- `M1_CODEBASE_OVERVIEW.md` — Web dashboard codebase summary
- `M2_CODEBASE_OVERVIEW.md` — Mobile app codebase summary
- `M3_CODEBASE_OVERVIEW.md` — Backend API codebase summary
- `PRESENTATION_SCRIPT.md` — ML service panel presentation script
- `FUTURE_ENHANCEMENTS.md` — Planned features and upgrades

---

## Future Enhancements

- Replace LSTM with T-GCN (Temporal Graph Convolutional Network) for spatio-temporal traffic forecasting
- Integrate real CPCB and BMTC live data feeds
- Add Redis caching directly in the ML service
- Expand to other Indian cities

---

*DSU Major Project — 2026*
