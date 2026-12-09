const { Pool } = require('pg');

// Create a PostgreSQL connection pool.
const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

// Handle unexpected database connection errors.
pool.on('error', (error) => {
    console.error('Unexpected database error:', error);
});

module.exports = pool;