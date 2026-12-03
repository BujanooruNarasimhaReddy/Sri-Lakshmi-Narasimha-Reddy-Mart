require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const helmet = require('helmet');

const { initDatabase, getSequelize, getDialect } = require('./config/database');
const { defineModels } = require('./models');
const { seedData } = require('./services/seedRunner');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false,
}));
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(morgan('dev'));

// Static uploads & media directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

async function startServer() {
  try {
    console.log('======================================================================');
    console.log(' SRI LAKSHMI NARASIMHA MART - Supermarket Management & POS Backend');
    console.log('======================================================================');

    // 1. Initialize Database
    const { sequelize, dialect } = await initDatabase();

    // 2. Define Models and Associations
    const models = defineModels();
    models.sequelize = sequelize;

    // 3. Sync Tables (creates tables if not exist)
    await sequelize.sync();
    console.log(`[DB] Database schema synchronized successfully (${dialect.toUpperCase()}).`);

    // 4. Seed Essential Supermarket Grocery & Role Data
    await seedData(models);

    // 5. Mount API Routes
    app.use('/api', apiRoutes(models));

    // Global Error Handler
    app.use((err, req, res, next) => {
      console.error('[SERVER ERROR]', err);
      res.status(500).json({
        success: false,
        message: 'Internal server error occurred.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
      });
    });

    // Start HTTP Server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[HTTP] Backend Server running at http://localhost:${PORT}`);
      console.log(`[HTTP] Health check: http://localhost:${PORT}/api/health`);
      console.log('======================================================================');
    });
  } catch (err) {
    console.error('[FATAL] Failed to initialize server:', err);
    process.exit(1);
  }
}

startServer();
