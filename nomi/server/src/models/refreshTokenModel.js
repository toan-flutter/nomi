const pool = require('../config/database');

const createRefreshToken = async (
    userId,
    familyId,
    tokenHash,
    expiresAt,
    db = pool
) => {
    await db.query(
        `INSERT INTO refresh_tokens
            (user_id, family_id, token_hash, expires_at)
         VALUES ($1, $2, $3, $4)`,
        [userId, familyId, tokenHash, expiresAt]
    );
};

const findByHashForUpdate = async (tokenHash, db) => {
    const result = await db.query(
        `SELECT id, user_id, family_id, token_hash,
                expires_at, revoked_at
         FROM refresh_tokens
         WHERE token_hash = $1
         FOR UPDATE`,
        [tokenHash]
    );

    return result.rows[0] || null;
};

const revokeToken = async (tokenHash, replacedByHash = null, db = pool) => {
    await db.query(
        `UPDATE refresh_tokens
         SET revoked_at = NOW(),
             replaced_by_token_hash = $2
         WHERE token_hash = $1
           AND revoked_at IS NULL`,
        [tokenHash, replacedByHash]
    );
};

const revokeFamily = async (familyId, db) => {
    await db.query(
        `UPDATE refresh_tokens
         SET revoked_at = COALESCE(revoked_at, NOW())
         WHERE family_id = $1`,
        [familyId]
    );
};

const revokeAllForUser = async (userId, db) => {
    await db.query(
        `UPDATE refresh_tokens
         SET revoked_at = COALESCE(revoked_at, NOW())
         WHERE user_id = $1`,
        [userId]
    );
};

module.exports = {
    createRefreshToken,
    findByHashForUpdate,
    revokeToken,
    revokeFamily,
    revokeAllForUser,
};