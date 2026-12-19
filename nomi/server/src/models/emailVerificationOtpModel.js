const pool = require('../config/database');

const createOrReplaceOtp = async (
  userId,
  otpHash,
  expiresAt,
  db = pool
) => {
  const query = `
    INSERT INTO email_verification_otps (
      user_id,
      otp_hash,
      expires_at,
      attempts,
      last_sent_at
    )
    VALUES ($1, $2, $3, 0, NOW())
    ON CONFLICT (user_id)
    DO UPDATE SET
      otp_hash = EXCLUDED.otp_hash,
      expires_at = EXCLUDED.expires_at,
      attempts = 0,
      last_sent_at = NOW()
    RETURNING
      id,
      user_id,
      expires_at,
      attempts,
      last_sent_at;
  `;

  const values = [userId, otpHash, expiresAt];

  const result = await db.query(query, values);

  return result.rows[0];
};

const findOtpByUserIdForUpdate = async (userId, db = pool) => {
  const query = `
    SELECT
      id,
      user_id,
      otp_hash,
      expires_at,
      attempts,
      last_sent_at
    FROM email_verification_otps
    WHERE user_id = $1
    FOR UPDATE;
  `;

  const result = await db.query(query, [userId]);

  return result.rows[0] || null;
};

const incrementAttempts = async (userId, db = pool) => {
  const query = `
    UPDATE email_verification_otps
    SET attempts = attempts + 1
    WHERE user_id = $1
      AND attempts < 5
    RETURNING attempts;
  `;

  const result = await db.query(query, [userId]);

  return result.rows[0] || null;
};

const deleteOtp = async (userId, db = pool) => {
  const query = `
    DELETE FROM email_verification_otps
    WHERE user_id = $1;
  `;

  await db.query(query, [userId]);
};

module.exports = {
  createOrReplaceOtp,
  findOtpByUserIdForUpdate,
  incrementAttempts,
  deleteOtp,
};
