const pool = require('../config/database');

const findUserByEmail = async (email, db = pool) => {
  const query = `
    SELECT
      id,
      username,
      email,
      password_hash,
      is_email_verified,
      created_at,
      updated_at
    FROM users
    WHERE LOWER(email) = LOWER($1)
    LIMIT 1;
  `;

  const result = await db.query(query, [email]);

  return result.rows[0] || null;
};

const findUserByEmailForUpdate = async (email, db) => {
  const query = `
    SELECT
      id,
      username,
      email,
      password_hash,
      is_email_verified
    FROM users
    WHERE LOWER(email) = LOWER($1)
    LIMIT 1
    FOR UPDATE;
  `;

  const result = await db.query(query, [email]);

  return result.rows[0] || null;
};

const createUser = async (
  username,
  email,
  passwordHash,
  db = pool
) => {
  const query = `
    INSERT INTO users (
      username,
      email,
      password_hash
    )
    VALUES ($1, $2, $3)
    RETURNING
      id,
      username,
      email,
      is_email_verified,
      created_at;
  `;

  const values = [username, email, passwordHash];

  const result = await db.query(query, values);

  return result.rows[0];
};

const verifyUserEmail = async (userId, db = pool) => {
  const query = `
    UPDATE users
    SET
      is_email_verified = TRUE,
      updated_at = NOW()
    WHERE id = $1
    RETURNING
      id,
      username,
      email,
      is_email_verified;
  `;

  const result = await db.query(query, [userId]);

  return result.rows[0] || null;
};

const findUserById = async (userId, db = pool) => {
  const query = `
    SELECT
      id,
      username,
      email,
      is_email_verified,
      created_at,
      updated_at
    FROM users
    WHERE id = $1
    LIMIT 1;
  `;

  const result = await db.query(query, [userId]);

  return result.rows[0] || null;
};

module.exports = {
  findUserByEmail,
  findUserByEmailForUpdate,
  createUser,
  verifyUserEmail,
  findUserById,
};
