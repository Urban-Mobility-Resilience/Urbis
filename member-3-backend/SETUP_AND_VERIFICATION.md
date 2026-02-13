# M3 Backend - Setup and Verification Guide

## 🎯 Quick Start

### 1. Install Dependencies

```bash
cd member-3-backend
npm install
```

### 2. Setup Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
# Minimum required:
# - DATABASE_URL (PostgreSQL connection string)
# - JWT_SECRET (generate a secure random string)
# - JWT_REFRESH_SECRET (generate another secure random string)
```

### 3. Setup Database

```bash
# Run Prisma migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate

# (Optional) Seed database with demo data
npx prisma db seed
```

### 4. Start Server

```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm run build
npm start
```

Server should start on: **http://localhost:4000**

---

## ✅ Verification Checklist

### Basic Setup
- [ ] Dependencies installed (`npm install` completed without errors)
- [ ] `.env` file created and configured
- [ ] PostgreSQL running and accessible
- [ ] Redis running and accessible (optional, graceful degradation if not available)
- [ ] Prisma migrations applied successfully
- [ ] Server starts without errors

### Health Checks

Test the health endpoint:

```bash
curl http://localhost:4000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2026-02-12T...",
  "uptime": 123.456
}
```

- [ ] Health endpoint returns 200 OK
- [ ] Root endpoint (/) returns API information

### Authentication Flow

#### 1. Signup

```bash
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "SecurePass123!",
    "firstName": "Test",
    "lastName": "User"
  }'
```

- [ ] Returns 201 Created
- [ ] Returns user object (without passwordHash)
- [ ] Returns accessToken and refreshToken
- [ ] User created in database

#### 2. Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

- [ ] Returns 200 OK
- [ ] Returns accessToken and refreshToken
- [ ] lastLogin timestamp updated

#### 3. Access Protected Endpoint

```bash
# Replace <ACCESS_TOKEN> with token from signup/login
curl http://localhost:4000/api/preferences \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

- [ ] Returns 200 OK with user preferences
- [ ] Returns 401 without token
- [ ] Returns 401 with invalid token

#### 4. Refresh Token

```bash
curl -X POST http://localhost:4000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<REFRESH_TOKEN>"
  }'
```

- [ ] Returns new accessToken
- [ ] Old accessToken still works until expired

#### 5. Logout

```bash
curl -X POST http://localhost:4000/api/auth/logout \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<REFRESH_TOKEN>"
  }'
```

- [ ] Returns 200 OK
- [ ] Refresh token revoked in database
- [ ] Cannot use revoked token for refresh

### M1 Website Endpoints

#### KPIs

```bash
curl http://localhost:4000/api/kpis \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

- [ ] Returns KPI array
- [ ] Format matches M1's expected structure:
  ```json
  {
    "kpis": [
      {
        "id": "active-users",
        "title": "Active Users",
        "value": "123",
        "delta": 5.2,
        "subtitle": "Compared to last week"
      }
    ]
  }
  ```

#### Map Data

```bash
curl http://localhost:4000/api/map \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

- [ ] Returns map points array
- [ ] Format matches M1's expected structure:
  ```json
  {
    "points": [
      {
        "id": "point-1",
        "lat": 12.9716,
        "lng": 77.5946,
        "label": "Location Name",
        "value": 85,
        "type": "hub"
      }
    ]
  }
  ```

#### Reports

```bash
# List reports
curl http://localhost:4000/api/reports \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Create report
curl -X POST http://localhost:4000/api/reports \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Report",
    "type": "Performance",
    "format": "PDF"
  }'
```

- [ ] Can list reports
- [ ] Can create reports
- [ ] Format matches M1's expected structure

### M2 Mobile App Endpoints

#### Saved Locations

```bash
# Get locations
curl http://localhost:4000/api/locations \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Save location
curl -X POST http://localhost:4000/api/locations \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "locationType": "favorite",
    "name": "Favorite Cafe",
    "address": "123 Coffee St",
    "latitude": 12.9716,
    "longitude": 77.5946
  }'

# Set home location
curl -X PUT http://localhost:4000/api/locations/home \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Home",
    "latitude": 12.9352,
    "longitude": 77.6245
  }'
```

- [ ] Can get all saved locations
- [ ] Can save new location
- [ ] Can set home location
- [ ] Can set work location
- [ ] Can delete location

#### Trip History

```bash
# Log trip
curl -X POST http://localhost:4000/api/trips \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "originLat": 12.9716,
    "originLng": 77.5946,
    "destinationLat": 12.9352,
    "destinationLng": 77.6245,
    "mode": "driving",
    "distanceKm": 5.2,
    "durationMin": 15,
    "routeData": {}
  }'

# Get trips
curl http://localhost:4000/api/trips \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Get trip stats
curl http://localhost:4000/api/trips/stats \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

- [ ] Can log trips
- [ ] Can get trip history
- [ ] Can get trip statistics (includes CO2 calculations)

#### Issue Reports

```bash
# Create issue (with file upload - use multipart/form-data)
curl -X POST http://localhost:4000/api/issues \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -F "issueType=traffic" \
  -F "title=Traffic Jam" \
  -F "description=Heavy traffic on MG Road" \
  -F "latitude=12.9716" \
  -F "longitude=77.5946" \
  -F "photos=@/path/to/photo1.jpg" \
  -F "photos=@/path/to/photo2.jpg"

# Get issues
curl http://localhost:4000/api/issues \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

- [ ] Can create issue reports
- [ ] Can upload photos (up to 5, max 5MB each)
- [ ] Photos saved in uploads/issues/
- [ ] Can get user's issues
- [ ] Can update/delete issues

### ML API Integration

Ensure ML API (FastAPI) is running on port 8000 first.

```bash
# Check ML API health
curl http://localhost:4000/api/ml/health \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Predict pollution
curl -X POST http://localhost:4000/api/ml/predict/pollution \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "temperature_c": 28.5,
    "humidity_percent": 65.0,
    "wind_speed_kmh": 12.0,
    "precipitation_mm": 0.0,
    "traffic_volume_vph": 1200,
    "congestion_level": 0.7,
    "num_vehicles": 850,
    "avg_speed_kmh": 35.0,
    "road_surface_temp_c": 32.0
  }'

# Make same request again - should return faster (from cache)
```

- [ ] ML API health check works
- [ ] Pollution predictions work
- [ ] Traffic predictions work
- [ ] Route finding works
- [ ] Caching reduces response time on repeated requests
- [ ] Backend continues to work if ML API is down (graceful degradation)

### Testing

#### Unit Tests

```bash
npm test
```

- [ ] All JWT utility tests pass
- [ ] All password utility tests pass

#### Integration Tests

```bash
npm test -- auth.routes.test.ts
npm test -- location.routes.test.ts
```

- [ ] All auth route tests pass
- [ ] All location route tests pass

#### Test Coverage

```bash
npm run test:coverage
```

- [ ] Coverage report generated
- [ ] Coverage above 70% (aim for 80%+)

### Docker Deployment

```bash
# Build and start containers
docker-compose up --build

# Check container status
docker ps

# View logs
docker-compose logs -f m3-backend

# Test endpoint
curl http://localhost:4000/health
```

- [ ] All containers start successfully (m3-backend, postgres, redis)
- [ ] Database migrations run automatically
- [ ] Backend accessible on port 4000
- [ ] PostgreSQL accessible on port 5433
- [ ] Redis accessible on port 6379
- [ ] Volumes persist data correctly

### Integration with M1 & M2

#### M1 Website

Update M1's `.env`:
```env
VITE_API_BASE=http://localhost:4000/api
```

- [ ] M1 can login
- [ ] M1 displays KPIs
- [ ] M1 shows map data
- [ ] M1 can view reports
- [ ] No CORS errors

#### M2 Mobile App

Update M2's API config to `http://localhost:4000/api`

- [ ] M2 can login
- [ ] M2 can save locations
- [ ] M2 can log trips
- [ ] M2 can report issues with photos
- [ ] M2 syncs preferences

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port 4000
lsof -i :4000  # macOS/Linux
netstat -ano | findstr :4000  # Windows

# Kill the process or change PORT in .env
```

### Database Connection Error

```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Verify DATABASE_URL in .env
# Run migrations
npx prisma migrate dev --name init
```

### Redis Connection Error

```bash
# Check Redis is running
redis-cli ping  # Should return PONG

# Start Redis (if not running)
redis-server

# Backend will work without Redis (no caching)
```

### Prisma Client Not Generated

```bash
npx prisma generate
```

### File Upload Not Working

```bash
# Ensure uploads directory exists
mkdir -p uploads/issues

# Check file permissions
chmod 755 uploads/issues
```

### JWT Token Invalid

- Check JWT_SECRET and JWT_REFRESH_SECRET are set in .env
- Ensure secrets are at least 32 characters
- Verify token format: `Bearer <token>`

---

## 📊 Performance Benchmarks

Expected performance:
- **Health Check**: < 10ms
- **Login**: < 200ms (bcrypt hashing)
- **KPIs**: < 100ms
- **Map Data**: < 150ms
- **ML Predictions** (first call): 500-2000ms (depends on ML API)
- **ML Predictions** (cached): < 50ms
- **File Upload**: < 500ms for 5MB file

---

## 🔒 Security Checklist

- [ ] Passwords hashed with bcrypt (12 salt rounds)
- [ ] JWT secrets are strong and secret (not in version control)
- [ ] Rate limiting active (100 req/min general, 5 req/15min auth)
- [ ] CORS configured for allowed origins only
- [ ] Helmet security headers enabled
- [ ] Input validation with Zod schemas
- [ ] SQL injection prevented (Prisma parameterized queries)
- [ ] File upload validation (type, size, count)
- [ ] Error messages don't leak sensitive info

---

## 📝 Next Steps

After successful verification:

1. **Manual Testing**: Test all endpoints with Postman/Insomnia
2. **Load Testing**: Test with concurrent requests (optional)
3. **M1 Integration**: Connect M1 website and test full flow
4. **M2 Integration**: Connect M2 mobile app and test full flow
5. **Production Setup**:
   - Use strong JWT secrets
   - Set up production database
   - Configure proper CORS origins
   - Set up monitoring/logging
   - Deploy with Docker

---

## 📚 Additional Resources

- **API Documentation**: See README.md for full API reference
- **Database Schema**: View prisma/schema.prisma
- **Future Enhancements**: See FUTURE_ENHANCEMENTS.md
- **Docker Setup**: See docker-compose.yml
- **Environment Variables**: See .env.example

---

**Status**: ✅ M3 Backend Implementation Complete

**Version**: 1.0.0

**Last Updated**: February 12, 2026
