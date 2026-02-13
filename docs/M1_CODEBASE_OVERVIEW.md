# Member 1 — Web Dashboard: Codebase Overview

## What It Is
A React-based admin dashboard that serves as the mission control center for the Urban Mobility & Environmental Resilience Platform. It provides city administrators with real-time KPI monitoring, analytics, geospatial visualization, and system health tracking.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite 5 |
| Routing | React Router v6 |
| Charts | Recharts + custom SVG charts |
| Maps | Leaflet + React-Leaflet |
| Animations | Framer Motion |
| Styling | Plain CSS3 with CSS custom properties |
| Icons | Lucide React |
| State | React Context API (AppContext) |

---

## Folder Structure

```
src/
├── pages/          # Full page components (Dashboard, Analytics, Map, etc.)
├── components/     # Reusable UI components (Charts, KPICards, Modals, Filters)
├── layouts/        # MainLayout and AdminLayout wrappers
├── context/        # AppContext — theme, sidebar, data source, global errors
├── api/            # mockApi.js — abstraction layer for data fetching
├── hooks/          # useFilters.js
├── styles/         # global.css, theme.css, layout-extras.css
├── data/mock/      # JSON mock data files (kpis.json, timeseries.json, etc.)
└── utils/          # helpers.js, constants.js
```

---

## Key Pages

- **Dashboard** — KPI cards (Traffic Flow, Air Quality, Prediction Accuracy, Active Sensors), live alerts, zone monitoring with weather data
- **Analytics** — Three tabs: Overview (modal distribution, weekly load), Network Intelligence (heatmap, route status), Environmental (AQI trends, CO₂, EV metrics)
- **Map Dashboard** — Interactive Leaflet map centered on Bangalore; toggleable layers (Transit, Congestion, Eco-Nodes); colour-coded markers by severity
- **Reports** — Historical report archive with filtering and export
- **System Health** — Node uptime and reliability metrics
- **User Management** — Admin interface for user roles and permissions
- **Settings** — Theme switching, data source selection, sidebar preferences
- **Login / Signup** — Glassmorphism authentication pages

---

## Notable Design Decisions

- **Mock API layer** — all data goes through `mockApi.js`, making backend integration straightforward by swapping one file
- **No CSS-in-JS** — pure CSS with custom properties for theming; light and dark mode supported
- **Glassmorphism UI** — frosted glass aesthetic, rounded cards, subtle drop shadows
- **Framer Motion** — used for page transitions, card animations, and micro-interactions
- **Loading skeletons** — KPISkeleton, ChartSkeleton, TableSkeleton prevent layout shift during data loads
- **Error boundary** — global `ErrorBoundary` component wraps the app for graceful failure handling

---

## Current State
The frontend is fully built with mock data. Backend integration requires replacing `mockApi.js` calls with real API calls to the M3 backend (port 4000).
