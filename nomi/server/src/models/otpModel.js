const pool = require('../config/database');

const createOrReplaceOtp = async (
    userId,
    purpose,
    otpHash,
    expiresAt,
    db
) => {
    await db.query(
        `INSERT INTO otps
            (user_id, purpose, otp_hash, expires_at, attempts, last_sent_at)
         VALUES ($1, $2, $3, $4, 0, NOW())
         ON CONFLICT (user_id, purpose)
         DO UPDATE SET
            otp_hash = EXCLUDED.otp_hash,
            expires_at = EXCLUDED.expires_at,
            attempts = 0,
            last_sent_at = NOW(),
            created_at = NOW()`,
        [userId, purpose, otpHash, expiresAt]
    );
};

const findOtpByUserIdForUpdate = async (userId, purpose, db) => {
    const result = await db.query(
        `SELECT id, user_id, purpose, otp_hash, expires_at,
                attempts, last_sent_at
         FROM otps
         WHERE user_id = $1 AND purpose = $2
         FOR UPDATE`,
        [userId, purpose]
    );

    return result.rows[0] || null;
};

const incrementAttempts = async (userId, purpose, db) => {
    await db.query(
        `UPDATE otps
         SET attempts = attempts + 1
         WHERE user_id = $1 AND purpose = $2
           AND attempts < 5`,
        [userId, purpose]
    );
};

const deleteOtp = async (userId, purpose, db) => {
    await db.query(
        `DELETE FROM otps
         WHERE user_id = $1 AND purpose = $2`,
        [userId, purpose]
    );
};

module.exports = {
    createOrReplaceOtp,
    findOtpByUserIdForUpdate,
    incrementAttempts,
    deleteOtp,
};