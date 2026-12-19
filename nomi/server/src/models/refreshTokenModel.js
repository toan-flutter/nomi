const pool = require('../config/database');

// Create refresh token.
const createRefreshToken = async ({
  userId,
  tokenHash,
  expiresAt,
}) => {
  const result = await pool.query(
    `INSERT INTO refresh_tokens (
       user_id,
       token_hash,
       expires_at
     )
     VALUES ($1, $2, $3)
     RETURNING
       id,
       user_id,
       expires_at,
       created_at`,
    [userId, tokenHash, expiresAt]
  );

  return result.rows[0];
};

// Find active refresh token.
const findActiveRefreshToken = async (tokenHash) => {
  const result = await pool.query(
    `SELECT
       id,
       user_id,
       expires_at
     FROM refresh_tokens
     WHERE token_hash = $1
       AND revoked_at IS NULL
       AND expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );

  return result.rows[0] || null;
};

// Revoke refresh token.
const revokeRefreshToken = async (tokenHash) => {
  const result = await pool.query(
    `UPDATE refresh_tokens
     SET revoked_at = NOW()
     WHERE token_hash = $1
       AND revoked_at IS NULL
     RETURNING id`,
    [tokenHash]
  );

  return result.rows[0] || null;
};

module.exports = {
  createRefreshToken,
  findActiveRefreshToken,
  revokeRefreshToken,
};