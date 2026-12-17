const pool = require('../config/database');

// Find user by email.
const findUserByEmail = async (email) => {
  const result = await pool.query(
    `SELECT
       id,
       username,
       email,
       password_hash,
       is_email_verified
     FROM users
     WHERE email = $1
     LIMIT 1`,
    [email]
  );

  return result.rows[0] || null;
};

// Find and lock user during a transaction.
const findUserByEmailForUpdate = async (client, email) => {
  const result = await client.query(
    `SELECT
       id,
       username,
       email,
       is_email_verified
     FROM users
     WHERE email = $1
     FOR UPDATE`,
    [email]
  );

  return result.rows[0] || null;
};

// Create user.
const createUser = async (
  client,
  { username, email, passwordHash }
) => {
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

// Verify user email.
const verifyUserEmail = async (client, userId) => {
  const result = await client.query(
    `UPDATE users
     SET
       is_email_verified = TRUE,
       updated_at = NOW()
     WHERE id = $1
     RETURNING
       id,
       username,
       email,
       is_email_verified`,
    [userId]
  );

  return result.rows[0] || null;
};

module.exports = {
  findUserByEmail,
  findUserByEmailForUpdate,
  createUser,
  verifyUserEmail,
};
