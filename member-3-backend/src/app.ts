import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';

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

// Import routes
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

// API Routes
app.use('/api/auth', authLimiter, authRoutes);

// M1 Website Routes
app.use('/api/kpis', generalLimiter, kpiRoutes);
app.use('/api/timeseries', generalLimiter, kpiRoutes); // Timeseries is part of KPI
app.use('/api/anomalies', generalLimiter, kpiRoutes); // Anomalies is part of KPI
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
