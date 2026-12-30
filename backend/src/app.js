require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const openApiSpec = require('./docs/openapi');

const app = express();
app.use(morgan("dev"));

const authRoutes = require('./routes/auth.routes');
const productsRoutes = require('./routes/products.routes');
const categoriesRoutes = require('./routes/categories.routes');
const brandsRoutes = require('./routes/brands.routes');
const enquiriesRoutes = require('./routes/enquiries.routes');
const adminEnquiriesRoutes = require('./routes/admin-enquiries.routes');
const projectsRoutes = require('./routes/projects.routes');
const seoRoutes = require('./routes/seo.routes');
const adminUsersRoutes = require('./routes/admin-users.routes');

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

app.use(
  '/uploads',
  (_req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  },
  express.static(path.join(__dirname, '../uploads')),
);

const swaggerContentSecurityPolicy = (_req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; base-uri 'self'; font-src 'self' https: data:; form-action 'self'; frame-ancestors 'self'; img-src 'self' data: https:; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' https: 'unsafe-inline'",
  );
  next();
};

app.get('/api-docs.json', swaggerContentSecurityPolicy, (_req, res) => {
  res.status(200).json(openApiSpec);
});
app.use(
  '/api-docs',
  swaggerContentSecurityPolicy,
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, { explorer: true }),
);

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

app.use('/api/enquiries', enquiriesRoutes);

app.use('/api/admin/enquiries', adminEnquiriesRoutes);

app.use('/api', productsRoutes.publicRouter);

app.use('/api/admin', productsRoutes.adminRouter);

app.use('/api/admin', categoriesRoutes);

app.use('/api', brandsRoutes.publicRouter);

app.use('/api/admin', brandsRoutes.adminRouter);

app.use('/api/projects', projectsRoutes.publicRouter);

app.use('/api/admin/projects', projectsRoutes.adminRouter);

app.use('/api/seo', seoRoutes.publicRouter);

app.use('/api/seo/admin', seoRoutes.adminRouter);

app.use('/api/admin/users', adminUsersRoutes);

// ===============================
// Export
// ===============================
module.exports = app;