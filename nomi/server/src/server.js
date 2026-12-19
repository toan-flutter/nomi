require('dotenv').config();

const app = require('./app');
const pool = require('./config/database');

const PORT = Number(process.env.PORT || 3000);

const startServer = async () => {
  try {
    // Check database connection.
    await pool.query('SELECT 1');

    console.log('Database connected successfully.');

    app.listen(PORT, () => {
      console.log(`Nomi server is running on port ${PORT}.`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
