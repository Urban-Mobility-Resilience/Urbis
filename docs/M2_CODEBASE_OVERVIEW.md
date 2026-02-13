# Member 2 — Mobile App: Codebase Overview

## What It Is
A React Native (Expo) mobile application for citizens of Bangalore. It enables eco-friendly commute planning, real-time public transport tracking, environmental monitoring, and civic issue reporting — all in one platform.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.81 + Expo SDK 54 |
| Language | JavaScript + TypeScript (mixed) |
| Navigation | React Navigation 7 (Stack, Tab, Drawer) |
| Maps | React Native Maps + OSRM (routing) |
| Geolocation | expo-location + Nominatim (geocoding) |
| UI Components | React Native Paper (Material Design) |
| Animations | React Native Reanimated + expo-blur |
| Charts | React Native Chart Kit + Victory Native |
| Storage | AsyncStorage |
| Weather/AQI | OpenWeatherMap API |
| State | React Context API (Theme, Tabs, AI Chat, Notifications) |

---

## Folder Structure

```
member-2-mobile-app/
├── screens/            # 21 screen components
├── src/
│   ├── services/       # Business logic (routing, metro, bus, weather, AI)
│   ├── utils/          # Speed profiles, geospatial helpers
│   ├── data/           # Static data (69 metro stations with coordinates)
│   ├── constants/      # Color palette
│   ├── hooks/          # useLocationPermission
│   └── types/          # TypeScript interfaces
├── components/         # Reusable UI (loaders, map, charts)
├── navigation/         # RootNavigator, MainTabNavigator, TransportStackNavigator
├── context/            # TabBarContext, NotificationContext, AiChatContext
└── assets/             # Images, icons
```

---

## Key Screens

- **Home** — Dashboard with quick actions, AI commute insights, environmental overview
- **Commute Dashboard** — AI-powered planner with saved Home/Work locations
- **Traffic** — Real-time congestion map, turn-by-turn voice navigation, 3 route alternatives
- **Metro** — Namma Metro planner (Purple + Green lines, 69 stations), fare calculator, crowd prediction, next train timer
- **Metro Map** — Interactive metro network visualization
- **Bus** — BMTC bus tracking with arrival estimates and route search
- **Environment** — Live AQI, temperature, humidity, noise levels, composite health score
- **Report Issue** — Citizen reporting (potholes, streetlights, waste) with photo upload
- **Smart Parking** — Real-time parking availability and reservation
- **EV Stations** — EV charging station locator
- **AI Assistant** — Conversational AI for route recommendations
- **Profile / Settings / Notifications** — User management screens

---

## Key Services

| Service | Responsibility |
|---|---|
| `routingService.js` | OSRM-based routing with Bangalore-calibrated ETA (road type + peak-hour logic) |
| `MetroService.js` | Metro schedules, crowd prediction model, fare calculation |
| `BMTCService.js` | Bus route data and real-time arrival simulation |
| `EnvironmentService.js` | OpenWeatherMap AQI + weather, 5-min cached |
| `CortexService.js` | AI insights using Google News RSS + reverse geocoding |
| `storageService.ts` | AsyncStorage wrapper for preferences and history |

---

## Notable Features

- **Bangalore-specific calibration** — speed profiles for 8+ road types, peak-hour adjustments (8–10 AM, 5–8 PM), mode-specific corrections
- **Multi-modal journey planning** — combines car, metro, bus, auto, walk, and bike with cost and carbon estimates
- **Glassmorphism UI** — custom animated tab bar with spring physics, frosted glass overlays
- **Offline-first** — caching and fallback mechanisms for all external API calls
- **Voice navigation** — expo-speech for turn-by-turn audio guidance
- **Haptic feedback** — expo-haptics on key interactions

---

## Current State
The app is fully functional with real external APIs (weather, routing, geocoding) and simulated data for transit. Backend integration with M3 (port 4000) is the next step for user auth, trip logging, and issue reporting persistence.
