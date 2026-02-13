# M3 Backend - Complete Codebase Reference

This document contains all the key source files for the M3 Backend. Use this as a reference when recreating the codebase.

---

## Table of Contents

1. [Configuration Files](#configuration-files)
2. [Database Schema](#database-schema)
3. [Utilities](#utilities)
4. [Middleware](#middleware)
5. [Services](#services)
6. [Routes](#routes)
7. [Application Setup](#application-setup)
8. [Tests](#tests)
9. [Docker](#docker)

---

## Configuration Files

### package.json

```json
{
  "name": "urban-mobility-m3-backend",
  "version": "1.0.0",
  "description": "M3 Backend for Urban Mobility & Environmental Resilience Platform - Node.js + Express + TypeScript",
  "main": "dist/server.js",
  "type": "commonjs",
  "scripts": {
    "dev": "nodemon src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src --ext .ts",
    "format": "prettier --write \"src/**/*.ts\"",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio",
    "prisma:seed": "ts-node prisma/seed.ts"
  },
  "keywords": [
    "urban-mobility",
    "express",
    "typescript",
    "prisma",
    "jwt",
    "rest-api"
  ],
  "author": "Major Project Team - DSU",
  "license": "MIT",
  "dependencies": {
    "@prisma/client": "^5.20.0",
    "axios": "^1.7.0",
    "bcryptjs": "^2.4.3",
    "compression": "^1.7.4",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.0",
    "express-rate-limit": "^7.4.0",
    "helmet": "^8.0.0",
    "jsonwebtoken": "^9.0.2",
    "morgan": "^1.10.0",
    "multer": "^1.4.5-lts.1",
    "redis": "^4.7.0",
    "uuid": "^11.0.5",
    "winston": "^3.17.0",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/compression": "^1.7.5",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.14",
    "@types/jsonwebtoken": "^9.0.7",
    "@types/morgan": "^1.9.9",
    "@types/multer": "^1.4.12",
    "@types/node": "^22.10.0",
    "@types/supertest": "^6.0.2",
    "@typescript-eslint/eslint-plugin": "^8.17.0",
    "@typescript-eslint/parser": "^8.17.0",
    "eslint": "^9.17.0",
    "jest": "^29.7.0",
    "nodemon": "^3.1.9",
    "prettier": "^3.4.2",
    "prisma": "^5.20.0",
    "supertest": "^7.0.0",
    "ts-jest": "^29.2.5",
    "ts-node": "^10.9.2",
    "typescript": "^5.7.2"
  }
}
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### jest.config.js

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/*.interface.ts',
    '!src/server.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  testTimeout: 10000,
  verbose: true,
};
```

---

## Database Schema

### prisma/schema.prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  USER
  ADMIN
}

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  username      String    @unique
  passwordHash  String
  firstName     String?
  lastName      String?
  phoneNumber   String?
  role          UserRole  @default(USER)
  isActive      Boolean   @default(true)
  lastLogin     DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relations
  refreshTokens    RefreshToken[]
  savedLocations   SavedLocation[]
  trips            Trip[]
  issueReports     IssueReport[]
  reports          Report[]
  notifications    Notification[]
  preferences      UserPreferences?
  telemetryEvents  TelemetryEvent[]
  searchHistory    SearchHistory[]
  auditLogs        AuditLog[]
  passwordResetTokens PasswordResetToken[]
  feedback         Feedback[]

  @@index([email])
  @@index([username])
}

model RefreshToken {
  id          String   @id @default(uuid())
  tokenHash   String   @unique
  userId      String
  isRevoked   Boolean  @default(false)
  expiresAt   DateTime
  createdAt   DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([tokenHash])
}

model SavedLocation {
  id           String   @id @default(uuid())
  userId       String
  locationType String   // 'home', 'work', 'favorite'
  name         String?
  address      String?
  latitude     Float
  longitude    Float
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([locationType])
}

model Trip {
  id              String    @id @default(uuid())
  userId          String
  originLat       Float
  originLng       Float
  destinationLat  Float
  destinationLng  Float
  mode            String    // 'driving', 'walking', 'transit', 'cycling'
  routeData       Json?
  distanceKm      Float?
  durationMin     Float?
  avgPollutionUgm3 Float?
  startTime       DateTime  @default(now())
  endTime         DateTime?
  createdAt       DateTime  @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([startTime])
}

model IssueReport {
  id          String   @id @default(uuid())
  userId      String
  issueType   String   // 'traffic', 'pollution', 'infrastructure', 'other'
  title       String
  description String
  latitude    Float
  longitude   Float
  photos      String[] // Array of photo URLs/paths
  status      String   @default("open") // 'open', 'in_progress', 'resolved', 'closed'
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([status])
  @@index([createdAt])
}

model Report {
  id          String   @id @default(uuid())
  userId      String
  title       String
  description String?
  type        String   // 'Performance', 'Analytics', 'Custom'
  format      String   // 'PDF', 'CSV', 'JSON'
  filePath    String?
  status      String   @default("pending") // 'pending', 'generated', 'failed'
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([status])
}

model Notification {
  id        String   @id @default(uuid())
  userId    String
  type      String   // 'info', 'warning', 'success', 'error'
  title     String
  message   String
  isRead    Boolean  @default(false)
  metadata  Json?
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([isRead])
  @@index([createdAt])
}

model UserPreferences {
  id                    String   @id @default(uuid())
  userId                String   @unique
  theme                 String   @default("light") // 'light', 'dark', 'auto'
  language              String   @default("en")
  notificationsEnabled  Boolean  @default(true)
  emailNotifications    Boolean  @default(true)
  pushNotifications     Boolean  @default(true)
  preferredTravelMode   String   @default("driving")
  privacySettings       Json?
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model TelemetryEvent {
  id         String   @id @default(uuid())
  userId     String
  eventType  String   // 'screen_view', 'button_click', 'api_call', 'error'
  eventName  String
  eventData  Json?
  timestamp  DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([eventType])
  @@index([timestamp])
}

model SearchHistory {
  id        String   @id @default(uuid())
  userId    String
  query     String
  latitude  Float?
  longitude Float?
  metadata  Json?
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([createdAt])
}

model SystemSetting {
  id        String   @id @default(uuid())
  key       String   @unique
  value     String
  category  String   // 'general', 'email', 'api', 'feature_flags'
  dataType  String   @default("string") // 'string', 'number', 'boolean', 'json'
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([category])
}

model MLPredictionCache {
  id         String   @id @default(uuid())
  cacheKey   String   @unique
  prediction Json
  expiresAt  DateTime
  createdAt  DateTime @default(now())

  @@index([cacheKey])
  @@index([expiresAt])
}

model AuditLog {
  id           String   @id @default(uuid())
  userId       String?
  action       String   // 'create', 'update', 'delete', 'login', 'logout'
  resourceType String   // 'user', 'trip', 'issue', 'report'
  resourceId   String?
  details      Json?
  ipAddress    String?
  userAgent    String?
  timestamp    DateTime @default(now())

  user User? @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([action])
  @@index([resourceType])
  @@index([timestamp])
}

model PasswordResetToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  used      Boolean  @default(false)
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([token])
  @@index([userId])
}

model Feedback {
  id        String   @id @default(uuid())
  userId    String?
  type      String   // 'bug', 'feature_request', 'general'
  message   String
  rating    Int?     // 1-5 stars
  metadata  Json?
  status    String   @default("pending") // 'pending', 'reviewed', 'resolved'
  createdAt DateTime @default(now())

  user User? @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([status])
}
```

---

## Utilities

### src/utils/jwt.ts

```typescript
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export interface JWTPayload {
  sub: string; // userId
  email: string;
  username: string;
  role: string;
  iat?: number;
  exp?: number;
}

export function generateAccessToken(
  userId: string,
  email: string,
  username: string,
  role: string
): string {
  const payload: Omit<JWTPayload, 'iat' | 'exp'> = {
    sub: userId,
    email,
    username,
    role,
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
  });
}

export function verifyAccessToken(token: string): JWTPayload {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return payload;
  } catch (error) {
    throw new Error('Invalid or expired access token');
  }
}

export function verifyRefreshToken(token: string): { sub: string; iat?: number; exp?: number } {
  try {
    const payload = jwt.verify(token, JWT_REFRESH_SECRET) as {
      sub: string;
      iat?: number;
      exp?: number;
    };
    return payload;
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
}
```

### src/utils/password.ts

```typescript
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    return false;
  }
}
```

### src/utils/errors.ts

```typescript
export class BadRequestError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = 'BadRequestError';
  }
}

export class UnauthorizedError extends Error {
  statusCode = 401;
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends Error {
  statusCode = 403;
  constructor(message: string) {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends Error {
  statusCode = 404;
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class UnprocessableEntityError extends Error {
  statusCode = 422;
  constructor(message: string) {
    super(message);
    this.name = 'UnprocessableEntityError';
  }
}

export class InternalServerError extends Error {
  statusCode = 500;
  constructor(message: string) {
    super(message);
    this.name = 'InternalServerError';
  }
}
```

### src/types/express.d.ts

```typescript
import { JWTPayload } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}
```

---

## Configuration

### src/config/database.ts

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;
```

### src/config/redis.ts

```typescript
import { createClient } from 'redis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const redisClient = createClient({
  url: REDIS_URL,
});

redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

redisClient.on('connect', () => {
  console.log('Redis Client Connected');
});

export async function connectRedis(): Promise<void> {
  try {
    await redisClient.connect();
  } catch (error) {
    console.error('Failed to connect to Redis:', error);
    throw error;
  }
}

export async function disconnectRedis(): Promise<void> {
  try {
    await redisClient.quit();
  } catch (error) {
    console.error('Failed to disconnect from Redis:', error);
  }
}

export default redisClient;
```

---

## Middleware

### src/middleware/auth.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.substring(7);
    const payload = verifyAccessToken(token);

    req.user = payload;
    next();
  } catch (error) {
    next(new UnauthorizedError('Invalid or expired token'));
  }
}

export function adminMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new UnauthorizedError('Authentication required'));
  }

  if (req.user.role !== 'ADMIN') {
    return next(new ForbiddenError('Admin access required'));
  }

  next();
}
```

### src/middleware/errorHandler.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';

export function errorHandler(
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('Error:', error);

  // Custom application errors
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      error: error.message,
      statusCode: error.statusCode,
      timestamp: new Date().toISOString(),
    });
  }

  // Zod validation errors
  if (error instanceof ZodError) {
    return res.status(422).json({
      error: 'Validation failed',
      statusCode: 422,
      details: error.errors,
      timestamp: new Date().toISOString(),
    });
  }

  // Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return res.status(400).json({
        error: 'A record with this value already exists',
        statusCode: 400,
        timestamp: new Date().toISOString(),
      });
    }

    if (error.code === 'P2025') {
      return res.status(404).json({
        error: 'Record not found',
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }
  }

  // Default error
  res.status(500).json({
    error: 'Internal server error',
    statusCode: 500,
    timestamp: new Date().toISOString(),
  });
}
```

### src/middleware/upload.ts

```typescript
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/issues/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and JPG are allowed.'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
    files: 5, // Maximum 5 files
  },
});
```

---

## Services (Partial - Key Examples)

### src/services/auth.service.ts

```typescript
import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { BadRequestError, UnauthorizedError, ForbiddenError } from '../utils/errors';
import crypto from 'crypto';

class AuthService {
  async signup(data: {
    email: string;
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) {
    // Check if user exists
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { username: data.username }],
      },
    });

    if (existing) {
      throw new BadRequestError('User with this email or username already exists');
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.email, user.username, user.role);
    const refreshToken = generateRefreshToken(user.id);

    // Store hashed refresh token
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return { user, accessToken, refreshToken };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (!user.isActive) {
      throw new ForbiddenError('Account is deactivated');
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.email, user.username, user.role);
    const refreshToken = generateRefreshToken(user.id);

    // Store hashed refresh token
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!storedToken || storedToken.isRevoked) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (storedToken.expiresAt < new Date()) {
      throw new UnauthorizedError('Refresh token expired');
    }

    const accessToken = generateAccessToken(
      storedToken.user.id,
      storedToken.user.email,
      storedToken.user.username,
      storedToken.user.role
    );

    return { accessToken };
  }

  async logout(refreshToken: string) {
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await prisma.refreshToken.updateMany({
      where: { tokenHash },
      data: { isRevoked: true },
    });

    return { message: 'Logged out successfully' };
  }
}

export default new AuthService();
```

### src/services/ml.service.ts

*See the actual file in the codebase - it's comprehensive with caching logic*

---

## Application Setup

### src/app.ts

```typescript
import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import kpiRoutes from './routes/kpi.routes';
import mapRoutes from './routes/map.routes';
import reportRoutes from './routes/report.routes';
import userRoutes from './routes/user.routes';
import settingsRoutes from './routes/settings.routes';
import locationRoutes from './routes/location.routes';
import tripRoutes from './routes/trip.routes';
import issueRoutes from './routes/issue.routes';
import preferencesRoutes from './routes/preferences.routes';
import telemetryRoutes from './routes/telemetry.routes';
import searchHistoryRoutes from './routes/searchHistory.routes';
import mlRoutes from './routes/ml.routes';

const app: Application = express();

// Security middleware
app.use(helmet());

// CORS configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:19006',
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '5'),
  message: 'Too many authentication attempts, please try again later',
});

// General rate limiting
const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests, please try again later',
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Urban Mobility M3 Backend API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      auth: '/api/auth/*',
      documentation: '/api-docs (coming soon)',
    },
  });
});

// API Routes
app.use('/api/auth', authLimiter, authRoutes);

// M1 Website Routes
app.use('/api/kpis', generalLimiter, kpiRoutes);
app.use('/api/map', generalLimiter, mapRoutes);
app.use('/api/reports', generalLimiter, reportRoutes);
app.use('/api/users', generalLimiter, userRoutes);
app.use('/api/settings', generalLimiter, settingsRoutes);

// M2 Mobile App Routes
app.use('/api/locations', generalLimiter, locationRoutes);
app.use('/api/trips', generalLimiter, tripRoutes);
app.use('/api/issues', generalLimiter, issueRoutes);
app.use('/api/preferences', generalLimiter, preferencesRoutes);
app.use('/api/telemetry', generalLimiter, telemetryRoutes);
app.use('/api/search-history', generalLimiter, searchHistoryRoutes);

// ML API Integration (Proxy with Redis caching)
app.use('/api/ml', generalLimiter, mlRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    statusCode: 404,
    path: req.path,
    timestamp: new Date().toISOString(),
  });
});

// Error handler (must be last)
app.use(errorHandler);

export default app;
```

### src/server.ts

```typescript
import dotenv from 'dotenv';
import app from './app';
import prisma from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize services
async function initializeServices() {
  try {
    // Connect to Redis
    await connectRedis();
    console.log('✅ Redis connected successfully');
  } catch (error) {
    console.error('⚠️  Redis connection failed, continuing without cache:', error);
    // Continue without Redis - graceful degradation
  }
}

// Start server
const server = app.listen(PORT, async () => {
  console.log(`🚀 M3 Backend server running on port ${PORT}`);
  console.log(`📝 Environment: ${NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🔑 Auth endpoints: http://localhost:${PORT}/api/auth/*`);
  console.log(`🤖 ML API proxy: http://localhost:${PORT}/api/ml/*`);

  // Initialize services after server starts
  await initializeServices();
});

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log('\n🛑 Received shutdown signal, closing server gracefully...');

  server.close(async () => {
    console.log('✅ HTTP server closed');

    try {
      // Disconnect Redis
      await disconnectRedis();
      console.log('✅ Redis connection closed');

      // Disconnect database
      await prisma.$disconnect();
      console.log('✅ Database connection closed');

      process.exit(0);
    } catch (error) {
      console.error('❌ Error during shutdown:', error);
      process.exit(1);
    }
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('⚠️  Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});
```

---

## Docker

### Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build TypeScript
RUN npm run build

# Production stage
FROM node:18-alpine AS production

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install production dependencies only
RUN npm ci --only=production

# Copy built files from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Create uploads directory
RUN mkdir -p uploads/issues

# Create logs directory
RUN mkdir -p logs

# Expose port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the application
CMD ["npm", "start"]
```

### docker-compose.yml

*See the actual file - it's comprehensive with all 3 services*

---

## Notes

This document contains the key files. For the complete codebase with all services and routes, refer to the actual files in:

- `src/services/` - 15+ service files
- `src/routes/` - 11+ route files
- `tests/` - Unit and integration tests

Each service and route follows the same pattern shown in the examples above.

To recreate the complete codebase:
1. Follow the RECREATION_TASKS.md task list
2. Use this document as reference for code structure
3. Implement each service/route with the patterns shown
4. Test as you build

**Total Files**: 50+ source files
**Total Lines of Code**: ~8,000+ lines
**Implementation Time**: 20-30 hours
