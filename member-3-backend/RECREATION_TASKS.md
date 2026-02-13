# M3 Backend Recreation Task List

## Overview
Complete task breakdown for recreating the M3 Backend from scratch. Follow these tasks in order for a systematic build.

---

## Phase 1: Project Initialization

### Task 1.1: Initialize Node.js Project
- [ ] Create project directory `member-3-backend`
- [ ] Run `npm init -y`
- [ ] Update package.json name, description, author

### Task 1.2: Install Core Dependencies
```bash
npm install express dotenv @prisma/client bcryptjs jsonwebtoken \
  axios redis helmet cors compression morgan express-rate-limit \
  multer uuid winston zod
```

### Task 1.3: Install TypeScript & Dev Dependencies
```bash
npm install -D typescript @types/node @types/express @types/bcryptjs \
  @types/jsonwebtoken @types/cors @types/compression @types/morgan \
  @types/multer nodemon ts-node prisma jest ts-jest @types/jest \
  supertest @types/supertest eslint @typescript-eslint/parser \
  @typescript-eslint/eslint-plugin prettier
```

### Task 1.4: Configure TypeScript
- [ ] Create `tsconfig.json` with strict mode, ES2022 target
- [ ] Configure src/ → dist/ compilation
- [ ] Set up module resolution

### Task 1.5: Configure ESLint & Prettier
- [ ] Create `.eslintrc.json` for TypeScript linting
- [ ] Create `.prettierrc` for code formatting
- [ ] Add lint and format scripts to package.json

### Task 1.6: Create Project Structure
```
member-3-backend/
├── src/
│   ├── config/
│   ├── middleware/
│   ├── services/
│   ├── routes/
│   ├── utils/
│   ├── types/
│   ├── app.ts
│   └── server.ts
├── prisma/
├── tests/
│   ├── unit/
│   └── integration/
└── uploads/
```

---

## Phase 2: Database Schema & Configuration

### Task 2.1: Initialize Prisma
```bash
npx prisma init
```

### Task 2.2: Design Database Schema (prisma/schema.prisma)
Create 15 models:
- [ ] User model (id, email, username, passwordHash, role, etc.)
- [ ] RefreshToken model (token, userId, expiresAt, isRevoked)
- [ ] SavedLocation model (userId, locationType, lat, lng, name)
- [ ] Trip model (userId, origin, destination, mode, routeData)
- [ ] IssueReport model (userId, type, title, description, photos)
- [ ] Report model (userId, title, type, format, filePath)
- [ ] Notification model (userId, type, title, message, isRead)
- [ ] UserPreferences model (userId, theme, language, etc.)
- [ ] TelemetryEvent model (userId, eventType, eventData)
- [ ] SearchHistory model (userId, query, lat, lng)
- [ ] SystemSetting model (key, value, category)
- [ ] MLPredictionCache model (cacheKey, prediction, expiresAt)
- [ ] AuditLog model (userId, action, resourceType, details)
- [ ] PasswordResetToken model (userId, token, expiresAt)
- [ ] Feedback model (userId, type, message, rating)

### Task 2.3: Define Relationships
- [ ] User → RefreshTokens (one-to-many)
- [ ] User → SavedLocations (one-to-many)
- [ ] User → Trips (one-to-many)
- [ ] User → IssueReports (one-to-many)
- [ ] User → Reports (one-to-many)
- [ ] User → Notifications (one-to-many)
- [ ] User → UserPreferences (one-to-one)
- [ ] User → TelemetryEvents (one-to-many)
- [ ] User → SearchHistory (one-to-many)
- [ ] User → AuditLogs (one-to-many)

### Task 2.4: Database Configuration
- [ ] Create `src/config/database.ts` with PrismaClient singleton
- [ ] Add connection logging
- [ ] Configure error handling

---

## Phase 3: Utility Functions

### Task 3.1: JWT Utilities (src/utils/jwt.ts)
- [ ] `generateAccessToken()` - Create JWT with 15min expiry
- [ ] `generateRefreshToken()` - Create JWT with 7d expiry
- [ ] `verifyAccessToken()` - Verify and decode access token
- [ ] `verifyRefreshToken()` - Verify and decode refresh token
- [ ] Define JWTPayload interface

### Task 3.2: Password Utilities (src/utils/password.ts)
- [ ] `hashPassword()` - Hash password with bcrypt (12 rounds)
- [ ] `comparePassword()` - Compare plain password with hash

### Task 3.3: Error Classes (src/utils/errors.ts)
- [ ] `BadRequestError` class (400)
- [ ] `UnauthorizedError` class (401)
- [ ] `ForbiddenError` class (403)
- [ ] `NotFoundError` class (404)
- [ ] `UnprocessableEntityError` class (422)
- [ ] `InternalServerError` class (500)

### Task 3.4: TypeScript Types (src/types/express.d.ts)
- [ ] Extend Express Request interface with `user` property
- [ ] Define JWTPayload type

---

## Phase 4: Middleware

### Task 4.1: Authentication Middleware (src/middleware/auth.ts)
- [ ] `authMiddleware` - Verify JWT token from Authorization header
- [ ] `adminMiddleware` - Check if user has ADMIN role
- [ ] Extract user info and attach to req.user

### Task 4.2: Error Handler Middleware (src/middleware/errorHandler.ts)
- [ ] Catch all errors
- [ ] Format error responses consistently
- [ ] Log errors appropriately
- [ ] Handle Prisma errors, Zod errors, custom errors

### Task 4.3: Upload Middleware (src/middleware/upload.ts)
- [ ] Configure Multer for file uploads
- [ ] Set destination to `uploads/issues/`
- [ ] File filter: allow only JPEG, PNG, JPG
- [ ] Size limit: 5MB per file
- [ ] Max files: 5
- [ ] Generate unique filenames

---

## Phase 5: Authentication Service & Routes

### Task 5.1: Auth Service (src/services/auth.service.ts)
- [ ] `signup()` - Create user, hash password, generate tokens
- [ ] `login()` - Verify credentials, generate tokens, update lastLogin
- [ ] `refreshAccessToken()` - Verify refresh token, generate new access token
- [ ] `logout()` - Revoke refresh token
- [ ] Store hashed refresh tokens in database

### Task 5.2: Auth Routes (src/routes/auth.routes.ts)
- [ ] POST /signup - User registration with Zod validation
- [ ] POST /login - User login
- [ ] POST /refresh-token - Refresh access token
- [ ] POST /logout - Revoke refresh token
- [ ] Validate input with Zod schemas

---

## Phase 6: M1 Website Services & Routes

### Task 6.1: KPI Service (src/services/kpi.service.ts)
- [ ] `getKPIs()` - Calculate system KPIs
  - Active users count
  - Total trips count
  - Open issues count
  - Reports generated count
- [ ] Return format matching M1's kpis.json structure
- [ ] Include delta calculations (vs last week/month)

### Task 6.2: KPI Routes (src/routes/kpi.routes.ts)
- [ ] GET /api/kpis - Get all KPIs
- [ ] Require authentication

### Task 6.3: Map Service (src/services/map.service.ts)
- [ ] `getMapData()` - Generate map points
- [ ] Convert issue reports to map points
- [ ] Add static hub points (Bengaluru landmarks)
- [ ] Return format matching M1's mapdata.json structure

### Task 6.4: Map Routes (src/routes/map.routes.ts)
- [ ] GET /api/map - Get map data points
- [ ] Require authentication

### Task 6.5: Report Service (src/services/report.service.ts)
- [ ] `getReports()` - List user reports with pagination
- [ ] `createReport()` - Create new report
- [ ] `getReportById()` - Get single report
- [ ] `updateReport()` - Update report status
- [ ] `deleteReport()` - Delete report

### Task 6.6: Report Routes (src/routes/report.routes.ts)
- [ ] GET /api/reports - List reports
- [ ] POST /api/reports - Create report
- [ ] GET /api/reports/:id - Get report by ID
- [ ] PUT /api/reports/:id - Update report
- [ ] DELETE /api/reports/:id - Delete report

### Task 6.7: User Service (src/services/user.service.ts)
- [ ] `getAllUsers()` - List all users (admin only)
- [ ] `getUserById()` - Get user by ID
- [ ] `updateUser()` - Update user details
- [ ] `deactivateUser()` - Deactivate user account

### Task 6.8: User Routes (src/routes/user.routes.ts)
- [ ] GET /api/users - List users (admin)
- [ ] GET /api/users/:id - Get user (admin)
- [ ] PUT /api/users/:id - Update user (admin)
- [ ] DELETE /api/users/:id - Deactivate user (admin)

### Task 6.9: Settings Service (src/services/settings.service.ts)
- [ ] `getSettings()` - Get all system settings
- [ ] `getSetting()` - Get setting by key
- [ ] `updateSetting()` - Update setting value
- [ ] `createSetting()` - Create new setting

### Task 6.10: Settings Routes (src/routes/settings.routes.ts)
- [ ] GET /api/settings - Get all settings (admin)
- [ ] GET /api/settings/:key - Get setting by key (admin)
- [ ] PUT /api/settings/:key - Update setting (admin)
- [ ] POST /api/settings - Create setting (admin)

---

## Phase 7: M2 Mobile App Services & Routes

### Task 7.1: Location Service (src/services/location.service.ts)
- [ ] `getSavedLocations()` - Get all saved locations
- [ ] `saveLocation()` - Save new location (favorite)
- [ ] `setHomeLocation()` - Set/update home location
- [ ] `setWorkLocation()` - Set/update work location
- [ ] `getHomeLocation()` - Get home location
- [ ] `getWorkLocation()` - Get work location
- [ ] `deleteLocation()` - Delete saved location

### Task 7.2: Location Routes (src/routes/location.routes.ts)
- [ ] GET /api/locations - Get all saved locations
- [ ] POST /api/locations - Save new location
- [ ] PUT /api/locations/home - Set home location
- [ ] PUT /api/locations/work - Set work location
- [ ] GET /api/locations/home - Get home location
- [ ] GET /api/locations/work - Get work location
- [ ] DELETE /api/locations/:id - Delete location

### Task 7.3: Trip Service (src/services/trip.service.ts)
- [ ] `logTrip()` - Save trip to database
- [ ] `getTrips()` - Get trip history with pagination
- [ ] `getTripById()` - Get single trip
- [ ] `getTripStats()` - Calculate trip statistics
  - Total trips, distance, time
  - Average pollution exposure
  - Mode breakdown
  - CO2 saved (transit vs car: 0.12 kg/km)

### Task 7.4: Trip Routes (src/routes/trip.routes.ts)
- [ ] POST /api/trips - Log new trip
- [ ] GET /api/trips - Get trip history
- [ ] GET /api/trips/:id - Get trip by ID
- [ ] GET /api/trips/stats - Get trip statistics

### Task 7.5: Issue Service (src/services/issue.service.ts)
- [ ] `createIssue()` - Create issue report with photos
- [ ] `getIssues()` - Get user's issue reports
- [ ] `getIssueById()` - Get single issue
- [ ] `updateIssue()` - Update issue status
- [ ] `deleteIssue()` - Delete issue
- [ ] `uploadPhotos()` - Handle photo uploads

### Task 7.6: Issue Routes (src/routes/issue.routes.ts)
- [ ] POST /api/issues - Create issue (multipart/form-data)
- [ ] GET /api/issues - Get user issues
- [ ] GET /api/issues/:id - Get issue by ID
- [ ] PUT /api/issues/:id - Update issue
- [ ] DELETE /api/issues/:id - Delete issue

### Task 7.7: Preferences Service (src/services/preferences.service.ts)
- [ ] `getPreferences()` - Get user preferences
- [ ] `updatePreferences()` - Update preferences
- [ ] `resetPreferences()` - Reset to defaults

### Task 7.8: Preferences Routes (src/routes/preferences.routes.ts)
- [ ] GET /api/preferences - Get preferences
- [ ] PUT /api/preferences - Update preferences
- [ ] POST /api/preferences/reset - Reset to defaults

### Task 7.9: Telemetry Service (src/services/telemetry.service.ts)
- [ ] `logEvent()` - Log telemetry event
- [ ] `getEvents()` - Get user events
- [ ] `getEventStats()` - Get event statistics

### Task 7.10: Telemetry Routes (src/routes/telemetry.routes.ts)
- [ ] POST /api/telemetry - Log event
- [ ] GET /api/telemetry - Get events
- [ ] GET /api/telemetry/stats - Get statistics

### Task 7.11: Search History Service (src/services/searchHistory.service.ts)
- [ ] `saveSearch()` - Save search query
- [ ] `getRecentSearches()` - Get recent searches (limit 10)
- [ ] `clearHistory()` - Clear all search history
- [ ] `deleteSearch()` - Delete single search

### Task 7.12: Search History Routes (src/routes/searchHistory.routes.ts)
- [ ] POST /api/search-history - Save search
- [ ] GET /api/search-history - Get recent searches
- [ ] DELETE /api/search-history - Clear all history
- [ ] DELETE /api/search-history/:id - Delete single search

---

## Phase 8: ML API Integration

### Task 8.1: Redis Configuration (src/config/redis.ts)
- [ ] Create Redis client with connection URL
- [ ] `connectRedis()` - Connect to Redis
- [ ] `disconnectRedis()` - Disconnect from Redis
- [ ] Add connection event handlers
- [ ] Export singleton client

### Task 8.2: ML Service (src/services/ml.service.ts)
- [ ] `predictPollution()` - Proxy pollution prediction to ML API
  - Check Redis cache first (15min TTL)
  - Call ML API if cache miss
  - Store result in cache
- [ ] `predictTraffic()` - Proxy traffic prediction to ML API
  - Check Redis cache first (5min TTL)
  - Call ML API if cache miss
  - Store result in cache
- [ ] `findRoute()` - Proxy route finding to ML API
  - Check Redis cache first (10min TTL)
  - Call ML API if cache miss
  - Store result in cache
- [ ] `checkHealth()` - Check ML API health
- [ ] `generateCacheKey()` - Hash input data for cache key
- [ ] Graceful error handling

### Task 8.3: ML Routes (src/routes/ml.routes.ts)
- [ ] POST /api/ml/predict/pollution - Predict pollution
- [ ] POST /api/ml/predict/traffic - Predict traffic
- [ ] POST /api/ml/routes/find - Find optimal route
- [ ] GET /api/ml/health - ML API health check
- [ ] Require authentication

---

## Phase 9: Express Application Setup

### Task 9.1: Express App Configuration (src/app.ts)
- [ ] Create Express app instance
- [ ] Apply Helmet security headers
- [ ] Configure CORS with allowed origins from env
- [ ] Add compression middleware
- [ ] Add body parser (JSON, urlencoded)
- [ ] Add Morgan logging (skip in test env)
- [ ] Configure rate limiters:
  - Auth limiter: 5 requests per 15 minutes
  - General limiter: 100 requests per minute
- [ ] Add health check endpoint (GET /health)
- [ ] Add root endpoint (GET /)
- [ ] Mount all route modules:
  - /api/auth → authRoutes (with authLimiter)
  - /api/kpis → kpiRoutes
  - /api/map → mapRoutes
  - /api/reports → reportRoutes
  - /api/users → userRoutes
  - /api/settings → settingsRoutes
  - /api/locations → locationRoutes
  - /api/trips → tripRoutes
  - /api/issues → issueRoutes
  - /api/preferences → preferencesRoutes
  - /api/telemetry → telemetryRoutes
  - /api/search-history → searchHistoryRoutes
  - /api/ml → mlRoutes
- [ ] Add 404 handler
- [ ] Add error handler middleware (must be last)

### Task 9.2: Server Entry Point (src/server.ts)
- [ ] Load environment variables
- [ ] Get PORT and NODE_ENV from env
- [ ] Create `initializeServices()` function:
  - Connect to Redis (with error handling)
- [ ] Start Express server on PORT
- [ ] Call initializeServices() after server starts
- [ ] Log startup information
- [ ] Implement graceful shutdown:
  - Close HTTP server
  - Disconnect Redis
  - Disconnect Prisma
  - Exit process
- [ ] Handle SIGTERM and SIGINT signals
- [ ] Handle uncaught exceptions and unhandled rejections

---

## Phase 10: Testing Infrastructure

### Task 10.1: Jest Configuration (jest.config.js)
- [ ] Configure ts-jest preset
- [ ] Set testEnvironment to node
- [ ] Configure test paths
- [ ] Set up coverage collection
- [ ] Configure setupFilesAfterEnv
- [ ] Set test timeout to 10000ms

### Task 10.2: Test Setup (tests/setup.ts)
- [ ] Load test environment variables
- [ ] Set NODE_ENV to 'test'
- [ ] Mock console methods
- [ ] Configure global test timeout

### Task 10.3: JWT Utils Tests (tests/unit/utils/jwt.test.ts)
- [ ] Test generateAccessToken()
- [ ] Test generateRefreshToken()
- [ ] Test verifyAccessToken()
- [ ] Test verifyRefreshToken()
- [ ] Test token expiry claims
- [ ] Test invalid token handling

### Task 10.4: Password Utils Tests (tests/unit/utils/password.test.ts)
- [ ] Test hashPassword()
- [ ] Test comparePassword() with correct password
- [ ] Test comparePassword() with incorrect password
- [ ] Test bcrypt format
- [ ] Test hashing performance (>50ms for security)

### Task 10.5: Auth Routes Integration Tests (tests/integration/auth.routes.test.ts)
- [ ] Test POST /api/auth/signup
  - Success case
  - Duplicate email rejection
  - Invalid email rejection
  - Weak password rejection
- [ ] Test POST /api/auth/login
  - Success case
  - Wrong password rejection
  - Non-existent user rejection
  - Inactive user rejection
- [ ] Test POST /api/auth/refresh-token
  - Success case
  - Invalid token rejection
  - Revoked token rejection
- [ ] Test POST /api/auth/logout
  - Success case
  - Token revocation verification
- [ ] Test protected routes
  - Access with valid token
  - Access without token
  - Access with invalid token

### Task 10.6: Location Routes Integration Tests (tests/integration/location.routes.test.ts)
- [ ] Test POST /api/locations
- [ ] Test GET /api/locations
- [ ] Test PUT /api/locations/home
- [ ] Test PUT /api/locations/work
- [ ] Test GET /api/locations/home
- [ ] Test DELETE /api/locations/:id
- [ ] Test user isolation (can't access other user's data)

---

## Phase 11: Docker & Deployment

### Task 11.1: Dockerfile
- [ ] Multi-stage build (builder + production)
- [ ] Builder stage:
  - Use node:18-alpine
  - Copy package files
  - Install dependencies
  - Copy source code
  - Generate Prisma Client
  - Build TypeScript
- [ ] Production stage:
  - Use node:18-alpine
  - Copy package files
  - Install production dependencies only
  - Copy built files from builder
  - Create uploads and logs directories
  - Expose port 4000
  - Add health check
  - Set CMD to start server

### Task 11.2: Docker Compose (docker-compose.yml)
- [ ] Define m3-backend service:
  - Build from Dockerfile
  - Expose port 4000
  - Environment variables
  - Depends on postgres and redis
  - Volume mounts for uploads and logs
  - Command: run migrations then start
- [ ] Define postgres service:
  - Use postgres:15-alpine
  - Expose port 5433 (5432 internal)
  - Environment variables for DB setup
  - Volume for data persistence
  - Health check
- [ ] Define redis service:
  - Use redis:7-alpine
  - Expose port 6379
  - Volume for data persistence
  - Health check
  - Enable AOF persistence
- [ ] Define network (bridge)
- [ ] Define volumes (postgres-data, redis-data)

### Task 11.3: .dockerignore
- [ ] Ignore node_modules, dist, logs, .env files
- [ ] Ignore git files, IDE files
- [ ] Ignore uploads/* but keep .gitkeep

---

## Phase 12: Environment & Documentation

### Task 12.1: Environment Files
- [ ] Create `.env.example` with all variables documented
- [ ] Create `.env.test` for test environment
- [ ] Add .env to .gitignore

### Task 12.2: README.md
- [ ] Project overview
- [ ] Architecture diagram
- [ ] Features list
- [ ] Prerequisites
- [ ] Installation steps
- [ ] API documentation overview
- [ ] Endpoint reference
- [ ] Testing instructions
- [ ] Docker deployment guide
- [ ] Integration instructions (M1, M2)
- [ ] Database schema overview
- [ ] Project structure
- [ ] Available scripts
- [ ] Security best practices
- [ ] Troubleshooting guide
- [ ] Performance benchmarks
- [ ] Environment variables reference

### Task 12.3: SETUP_AND_VERIFICATION.md
- [ ] Quick start guide
- [ ] Complete verification checklist:
  - Basic setup
  - Health checks
  - Authentication flow (with curl examples)
  - M1 endpoints (with curl examples)
  - M2 endpoints (with curl examples)
  - ML API integration (with curl examples)
  - Testing instructions
  - Docker deployment
  - Integration with M1 & M2
- [ ] Troubleshooting section
- [ ] Performance benchmarks
- [ ] Security checklist
- [ ] Next steps

### Task 12.4: Package.json Scripts
- [ ] `dev` - Start with nodemon
- [ ] `build` - Compile TypeScript
- [ ] `start` - Run production server
- [ ] `test` - Run Jest tests
- [ ] `test:watch` - Run tests in watch mode
- [ ] `test:coverage` - Run tests with coverage
- [ ] `lint` - Run ESLint
- [ ] `format` - Run Prettier
- [ ] `prisma:generate` - Generate Prisma Client
- [ ] `prisma:migrate` - Run migrations
- [ ] `prisma:studio` - Open Prisma Studio
- [ ] `prisma:seed` - Seed database

---

## Phase 13: Final Polish

### Task 13.1: Code Quality
- [ ] Run ESLint and fix all issues
- [ ] Run Prettier to format all files
- [ ] Remove console.logs (except intentional logging)
- [ ] Add comments for complex logic
- [ ] Ensure consistent naming conventions

### Task 13.2: Security Review
- [ ] Ensure passwords never logged
- [ ] Verify JWT secrets not in code
- [ ] Check file upload security
- [ ] Verify rate limiting is active
- [ ] Ensure proper error messages (no sensitive data)
- [ ] Check CORS configuration
- [ ] Verify input validation on all endpoints

### Task 13.3: Testing
- [ ] Run all unit tests
- [ ] Run all integration tests
- [ ] Check test coverage (aim for 80%+)
- [ ] Manual testing with Postman/Insomnia
- [ ] Test Docker deployment locally

### Task 13.4: Documentation Review
- [ ] Verify README accuracy
- [ ] Test all code examples in docs
- [ ] Ensure env variables documented
- [ ] Check API endpoint documentation
- [ ] Verify setup instructions work

---

## Phase 14: Deployment Preparation

### Task 14.1: Production Configuration
- [ ] Set strong JWT secrets
- [ ] Configure production DATABASE_URL
- [ ] Set production REDIS_URL
- [ ] Configure production CORS origins
- [ ] Set NODE_ENV=production
- [ ] Configure production logging

### Task 14.2: Database Migration
- [ ] Run `npx prisma migrate deploy` in production
- [ ] Verify all tables created
- [ ] Create admin user account
- [ ] (Optional) Seed with initial data

### Task 14.3: Health Monitoring
- [ ] Verify /health endpoint works
- [ ] Test Redis connection
- [ ] Test database connection
- [ ] Test ML API connectivity
- [ ] Monitor logs for errors

---

## Summary Checklist

**Project Setup**
- [ ] Node.js project initialized
- [ ] Dependencies installed
- [ ] TypeScript configured
- [ ] Project structure created

**Database**
- [ ] Prisma initialized
- [ ] 15 models defined
- [ ] Relationships configured
- [ ] Migrations ready

**Core Services**
- [ ] Authentication (signup, login, logout, refresh)
- [ ] M1 endpoints (5 services: KPI, Map, Reports, Users, Settings)
- [ ] M2 endpoints (6 services: Locations, Trips, Issues, Preferences, Telemetry, SearchHistory)
- [ ] ML API integration with caching

**Infrastructure**
- [ ] Express app configured
- [ ] Middleware implemented
- [ ] Error handling
- [ ] File uploads
- [ ] Redis caching

**Testing**
- [ ] Jest configured
- [ ] Unit tests (JWT, password)
- [ ] Integration tests (auth, locations)
- [ ] Test coverage >70%

**Deployment**
- [ ] Dockerfile created
- [ ] docker-compose.yml configured
- [ ] Environment files ready
- [ ] Documentation complete

**Total Tasks**: 120+
**Estimated Time**: 20-30 hours for experienced developer
**Complexity**: Intermediate to Advanced

---

## Tips for Recreation

1. **Work in phases** - Complete each phase fully before moving to next
2. **Test as you go** - Test each service/route immediately after creation
3. **Use Prisma Studio** - Visualize database during development
4. **Keep .env updated** - Add variables as you create features
5. **Commit frequently** - Git commit after each major task
6. **Read M1/M2 code** - Understand exact data formats they expect
7. **Use TypeScript strictly** - Let types catch errors early
8. **Start without ML API** - Build core features first, add ML later
9. **Test with Postman** - Create collection for manual testing
10. **Follow REST conventions** - Consistent endpoint naming

---

## Common Pitfalls to Avoid

1. **Don't skip Zod validation** - Always validate input
2. **Don't store plain text passwords** - Always hash
3. **Don't expose passwordHash** - Always exclude from responses
4. **Don't forget error handling** - Wrap async code in try-catch
5. **Don't skip authentication** - Protect all routes except auth endpoints
6. **Don't hardcode values** - Use environment variables
7. **Don't ignore TypeScript errors** - Fix them, don't use 'any'
8. **Don't skip database migrations** - Always migrate in order
9. **Don't forget graceful degradation** - Handle Redis/ML API being down
10. **Don't commit .env** - Keep secrets out of git

---

**Recreation Status**: Complete task list provided ✅
**Maintainability**: High - well organized into phases
**Complexity**: Structured for systematic implementation
