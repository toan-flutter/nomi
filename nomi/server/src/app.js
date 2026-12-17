const express = require('express');

const authRoutes = require('./routes/authRoutes');
const errorMiddleware = require('./middlewares/errorMiddleware');
const AppError = require('./errors/AppError');

const app = express();

// Parse JSON request body.
app.use(express.json());

// Health check.
app.get('/health', (req, res) => {
  return res.status(200).json({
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
