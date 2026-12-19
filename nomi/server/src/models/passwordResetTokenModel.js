const pool = require('../config/database');

const createResetToken = async (
    userId,
    tokenHash,
    expiresAt,
    db
) => {
    const result = await db.query(
        `INSERT INTO password_reset_tokens
            (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [userId, tokenHash, expiresAt]
    );

    return result.rows[0];
};

const findByHash = async (tokenHash, db = pool) => {
    const result = await db.query(
        `SELECT id, user_id, token_hash, expires_at, used_at
         FROM password_reset_tokens
         WHERE token_hash = $1`,
        [tokenHash]
    );

    return result.rows[0] || null;
};

const findByHashForUpdate = async (tokenHash, db) => {
    const result = await db.query(
        `SELECT id, user_id, token_hash, expires_at, used_at
         FROM password_reset_tokens
         WHERE token_hash = $1
         FOR UPDATE`,
        [tokenHash]
    );

    return result.rows[0] || null;
};

const markAsUsed = async (tokenId, db) => {
    await db.query(
        `UPDATE password_reset_tokens
         SET used_at = NOW()
         WHERE id = $1 AND used_at IS NULL`,
        [tokenId]
    );
};

const deleteAllForUser = async (userId, db) => {
    await db.query(
        `DELETE FROM password_reset_tokens
         WHERE user_id = $1`,
        [userId]
    );
};

module.exports = {
    createResetToken,
    findByHash,
    findByHashForUpdate,
    markAsUsed,
    deleteAllForUser,
};