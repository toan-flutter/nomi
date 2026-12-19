const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const AppError = require('./errors/AppError');
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

// Global middlewares.
app.use(cors());
app.use(express.json());

// Health check.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Nomi API is running.',
  });
});

// Authentication routes.
app.use('/api/auth', authRoutes);

// Handle unknown routes.
app.use((req, res, next) => {
  next(new AppError('Route not found.', 404));
});

// Global error handler.
app.use(errorMiddleware);

module.exports = app;
