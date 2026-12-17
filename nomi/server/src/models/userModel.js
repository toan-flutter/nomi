const pool = require('../config/database');

// Find a user by email.
const findUserByEmail = async (email) => {
    const result = await pool.query(
        `SELECT
            id,
            username,
            email,
            is_email_verified
         FROM users
         WHERE email = $1`,
        [email]
    );

    return result.rows[0] || null;
};

// Create a new user.
const createUser = async (client, username, email, passwordHash) => {
    const result = await client.query(
        `INSERT INTO users (
            username,
            email,
            password_hash,
            is_email_verified
        )
        VALUES ($1, $2, $3, FALSE)
        RETURNING
            id,
            username,
            email,
            is_email_verified,
            created_at`,
        [username, email, passwordHash]
    );

    return result.rows[0];
};

// Mark a user's email as verified.
const verifyUserEmail = async (client, userId) => {
    await client.query(
        `UPDATE users
         SET is_email_verified = TRUE
         WHERE id = $1`,
        [userId]
    );
};

module.exports = {
    findUserByEmail,
    createUser,
    verifyUserEmail,
};
