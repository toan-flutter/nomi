const pool = require('../config/database');

const createRefreshToken = async (
  userId,
  tokenHash,
  expiresAt,
  db = pool
) => {
  const query = `
    INSERT INTO refresh_tokens (
      user_id,
      token_hash,
      expires_at
    )
    VALUES ($1, $2, $3)
    RETURNING
      id,
      user_id,
      expires_at,
      created_at;
  `;

  const values = [userId, tokenHash, expiresAt];

  const result = await db.query(query, values);

  return result.rows[0];
};

const findActiveRefreshToken = async (tokenHash, db = pool) => {
  const query = `
    SELECT
      id,
      user_id,
      token_hash,
      expires_at,
      revoked_at
    FROM refresh_tokens
    WHERE token_hash = $1
      AND revoked_at IS NULL
      AND expires_at > NOW()
    LIMIT 1;
  `;

  const result = await db.query(query, [tokenHash]);

  return result.rows[0] || null;
};

const revokeRefreshToken = async (tokenHash, db = pool) => {
  const query = `
    UPDATE refresh_tokens
    SET revoked_at = NOW()
    WHERE token_hash = $1
      AND revoked_at IS NULL
    RETURNING id;
  `;

  const result = await db.query(query, [tokenHash]);

  return result.rows[0] || null;
};

module.exports = {
  createRefreshToken,
  findActiveRefreshToken,
  revokeRefreshToken,
};
