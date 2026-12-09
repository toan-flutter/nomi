const express = require('express');

const authRoutes = require('./routes/authRoutes');
const AppError = require('./errors/AppError');
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

// Parse incoming JSON requests.
app.use(express.json());

// Health check endpoint.
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Nomi server is running.',
    });
});

// Register authentication routes.
app.use('/api/auth', authRoutes);

// Handle unknown routes.
app.use((req, res, next) => {
    next(new AppError('Route not found.', 404));
});

// Handle all application errors.
app.use(errorMiddleware);

module.exports = app;
