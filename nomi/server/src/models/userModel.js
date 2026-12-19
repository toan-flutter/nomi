const pool = require('../config/database');

const findUserByEmail = async (email, db = pool) => {
    const result = await db.query(
        `SELECT id, username, email, password_hash,
                is_email_verified, created_at
         FROM users
         WHERE LOWER(email) = LOWER($1)
         LIMIT 1`,
        [email]
    );

    return result.rows[0] || null;
};

const findUserByEmailForUpdate = async (email, db) => {
    const result = await db.query(
        `SELECT id, username, email, password_hash,
                is_email_verified, created_at
         FROM users
         WHERE LOWER(email) = LOWER($1)
         LIMIT 1
         FOR UPDATE`,
        [email]
    );

    return result.rows[0] || null;
};

const findUserById = async (userId, db = pool) => {
    const result = await db.query(
        `SELECT id, username, email, is_email_verified, created_at
         FROM users
         WHERE id = $1`,
        [userId]
    );

    return result.rows[0] || null;
};

const findUserByIdForUpdate = async (userId, db) => {
    const result = await db.query(
        `SELECT id, username, email, password_hash, is_email_verified
         FROM users
         WHERE id = $1
         FOR UPDATE`,
        [userId]
    );

    return result.rows[0] || null;
};

const createUser = async (username, email, passwordHash, db) => {
    const result = await db.query(
        `INSERT INTO users (username, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, username, email, is_email_verified, created_at`,
        [username, email, passwordHash]
    );

    return result.rows[0];
};

const verifyUserEmail = async (userId, db) => {
    await db.query(
        `UPDATE users
         SET is_email_verified = TRUE,
             updated_at = NOW()
         WHERE id = $1`,
        [userId]
    );
};

const updatePassword = async (userId, passwordHash, db) => {
    await db.query(
        `UPDATE users
         SET password_hash = $1,
             updated_at = NOW()
         WHERE id = $2`,
        [passwordHash, userId]
    );
};

module.exports = {
    findUserByEmail,
    findUserByEmailForUpdate,
    findUserById,
    findUserByIdForUpdate,
    createUser,
    verifyUserEmail,
    updatePassword,
};