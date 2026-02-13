# M3 Backend - Urban Mobility Platform

Backend API server for the Urban Mobility & Environmental Resilience Platform, serving both M1 (React Website) and M2 (React Native Mobile App).

## Technology Stack

- **Framework:** Node.js + Express + TypeScript
- **Database:** PostgreSQL 15 (with Prisma ORM)
- **Cache:** Redis
- **Authentication:** JWT with refresh tokens
- **File Upload:** Multer
- **Validation:** Zod
- **Testing:** Jest + Supertest

## Features

- ✅ JWT-based authentication (access + refresh tokens)
- ✅ User management (signup, login, profile)
- ✅ M1 Website endpoints (KPIs, map, reports, analytics)
- ✅ M2 Mobile endpoints (locations, trips, issues, telemetry)
- ✅ ML API integration with Redis caching
- ✅ File uploads for issue reports
- ✅ Rate limiting and security
- ✅ Docker support

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- PostgreSQL 15
- Redis 7
- npm >= 9.0.0

### Installation

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your configuration

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Seed database
npm run prisma:seed

# Start development server
npm run dev
```

Server will start at: http://localhost:4000

### Production Build

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh-token` - Refresh access token

### M1 Website Endpoints
- `GET /api/kpis` - Key Performance Indicators
- `GET /api/map` - Map data points
- `GET /api/reports` - Reports list
- `GET /api/users` - User management (admin)
- `GET /api/settings` - System settings (admin)

### M2 Mobile App Endpoints
- `GET /api/locations` - Saved locations
- `POST /api/locations` - Save new location
- `GET /api/trips` - Trip history
- `POST /api/trips` - Log trip
- `GET /api/trips/stats` - Trip statistics
- `POST /api/issues` - Report issue (with photos)
- `GET /api/preferences` - User preferences

### ML API Proxy (Optional)
- `POST /api/ml/predict/pollution` - Pollution prediction
- `POST /api/ml/predict/traffic` - Traffic prediction
- `POST /api/ml/routes/find` - Route finding

## Database Schema

Prisma schema includes:
- **User** - User accounts and authentication
- **SavedLocation** - Home, work, favorite locations
- **Trip** - Trip history with route data
- **IssueReport** - User-reported issues with photos
- **Report** - System reports
- **Notification** - User notifications
- **RefreshToken** - JWT refresh tokens
- More models for telemetry, preferences, etc.

View schema: `prisma/schema.prisma`

## Scripts

```bash
npm run dev              # Start development server with hot reload
npm run build            # Build TypeScript to JavaScript
npm start                # Start production server
npm test                 # Run tests
npm test:watch           # Run tests in watch mode
npm test:coverage        # Run tests with coverage
npm run lint             # Lint code
npm run format           # Format code with Prettier
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio (database GUI)
npm run prisma:seed      # Seed database with sample data
```

## Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f m3-backend
```

Services:
- **m3-backend** - API server (port 4000)
- **postgres** - PostgreSQL database (port 5433)
- **redis** - Redis cache (port 6379)

## Testing

```bash
# Run all tests
npm test

# Run specific test file
npm test -- auth.service.test.ts

# Run with coverage
npm test:coverage
```

## Environment Variables

See `.env.example` for all available environment variables.

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `ML_API_URL` - ML API endpoint (default: http://localhost:8000)
- `JWT_SECRET` - Secret for access tokens
- `JWT_REFRESH_SECRET` - Secret for refresh tokens
- `ALLOWED_ORIGINS` - CORS allowed origins

## Project Structure

```
member-3-backend/
├── src/
│   ├── config/          # Database, Redis, env configuration
│   ├── middleware/      # Auth, validation, error handling
│   ├── services/        # Business logic
│   ├── routes/          # API routes
│   ├── controllers/     # Route controllers
│   ├── types/           # TypeScript types
│   ├── utils/           # Utility functions
│   ├── schemas/         # Zod validation schemas
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── migrations/      # Database migrations
├── tests/               # Test files
├── uploads/             # Uploaded files
├── logs/                # Application logs
└── dist/                # Compiled JavaScript (gitignored)
```

## Integration with Other Components

### M1 Website (React)
Update M1's `.env`:
```
VITE_API_BASE=http://localhost:4000/api
```

### M2 Mobile App (React Native)
Update M2's config to point to:
```
http://localhost:4000/api
```

### M4 ML API (FastAPI)
Ensure ML API is running on port 8000. M3 will proxy requests with caching.

## Security

- Passwords hashed with bcrypt (salt rounds: 12)
- JWT tokens with short expiry (15 min access, 7 days refresh)
- Rate limiting (100 req/min, 5 auth req/15 min)
- CORS configured for allowed origins
- Helmet for security headers
- Input validation with Zod
- SQL injection protection (Prisma parameterized queries)

## Performance

- Redis caching for ML predictions:
  - Pollution: 15 min TTL
  - Traffic: 5 min TTL
  - Routes: 10 min TTL
- Compression middleware (gzip)
- Database indices on frequently queried columns
- Pagination for large datasets

## Contributing

1. Create feature branch
2. Make changes
3. Write tests
4. Run linter and tests
5. Submit PR

## License

MIT License - See LICENSE file

## Support

For issues and questions:
- GitHub Issues: [Link to repo]
- Email: support@urbanmobility.com
- Documentation: /docs

---

**Version:** 1.0.0
**Last Updated:** February 12, 2026
**Maintained By:** M4 (Rahul) - Major Project Team, DSU
