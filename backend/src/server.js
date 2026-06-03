const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const config = require('./config/env');
const { testAWSConnection } = require('./config/aws');

// Import Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const transactionRoutes = require('./routes/transactions');
const uploadRoutes = require('./routes/uploads');
const analyticsRoutes = require('./routes/analytics');
const reportRoutes = require('./routes/reports');

// Import Middleware
const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/auth');

// Initialize Express
const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet());
app.use(compression());

// CORS Configuration
app.use(cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: config.NODE_ENV === 'development' ? 1000 : 100, // More lenient in dev
  message: 'Too many requests from this IP, please try again later.'
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.NODE_ENV === 'development' ? 100 : 5, // More lenient in dev
  message: 'Too many login attempts, please try again later.'
});

app.use('/api/', limiter);

// Body Parser Middleware
app.use(express.json({ limit: config.UPLOAD_SIZE_LIMIT }));
app.use(express.urlencoded({ extended: true, limit: config.UPLOAD_SIZE_LIMIT }));

// Logging Middleware
if (config.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/transactions', authMiddleware, transactionRoutes);
app.use('/api/uploads', authMiddleware, uploadRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);
app.use('/api/reports', authMiddleware, reportRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path
  });
});

// Error Handler Middleware (must be last)
app.use(errorHandler);

// Server Startup
const startServer = async () => {
  try {
    // Validate Environment Variables
    config.VALIDATE_ENV();

    // Test AWS Connection (skip in dev mode for mock DB)
    if (config.NODE_ENV === 'production') {
      const awsConnected = await testAWSConnection();
      if (!awsConnected) {
        throw new Error('AWS connection failed');
      }
    } else {
      console.log('ℹ Development mode: Using mock database (AWS not required)');
    }

    // Start Server
    app.listen(config.PORT, () => {
      console.log(`
╔════════════════════════════════════════════════╗
║  Banking Transaction Analysis System           ║
║  Backend Server Running                        ║
╠════════════════════════════════════════════════╣
║  Port:     ${config.PORT}                      ║
║  Env:      ${config.NODE_ENV.toUpperCase()}   ║
║  Region:   ${config.AWS_REGION}                ║
║  Database: ${config.NODE_ENV === 'development' ? 'Mock (In-Memory)' : 'DynamoDB'}    ║
╚════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle Unhandled Rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});

// Handle Uncaught Exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Start the server
startServer();

module.exports = app;
