require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const app = express();
app.use(morgan("dev"));

const authRoutes = require('./routes/auth.routes');
const productsRoutes = require('./routes/products.routes');
const categoriesRoutes = require('./routes/categories.routes');

// ===============================
// Security
// ===============================
app.use(helmet());

// ===============================
// CORS
// ===============================
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200'
  })
);

// ===============================
// Logger
// ===============================
app.use(morgan('dev'));

// ===============================
// JSON Body Parser
// IMPORTANT: BEFORE ROUTES
// ===============================
app.use(express.json());

// ===============================
// URL Encoded Body Parser
// ===============================
app.use(
  express.urlencoded({
    extended: true
  })
);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ===============================
// Health Check
// ===============================
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Prisha Enterprises API is running',
    timestamp: new Date().toISOString()
  });
});

// ===============================
// API Root
// ===============================
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Prisha Enterprises API'
  });
});

// ===============================
// Routes
// ===============================
app.use('/api/admin/auth', authRoutes);

app.use('/api/admin', productsRoutes);

app.use('/api/admin', categoriesRoutes);

// ===============================
// Export
// ===============================
module.exports = app;