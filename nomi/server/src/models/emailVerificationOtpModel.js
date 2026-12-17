// Find an OTP by user ID and lock the row.
const findOtpByUserId = async (client, userId) => {
    const result = await client.query(
        `SELECT
            id,
            user_id,
            otp_hash,
            expires_at,
            attempts,
            last_sent_at
         FROM email_verification_otps
         WHERE user_id = $1
         FOR UPDATE`,
        [userId]
    );

    return result.rows[0] || null;
};

// Create a new OTP.
const createOtp = async (client, userId, otpHash) => {
    const result = await client.query(
        `INSERT INTO email_verification_otps (
            user_id,
            otp_hash,
            expires_at,
            attempts,
            last_sent_at
        )
        VALUES (
            $1,
            $2,
            NOW() + INTERVAL '5 minutes',
            0,
            NOW()
        )
        RETURNING
            id,
            user_id,
            expires_at`,
        [userId, otpHash]
    );

    return result.rows[0];
};

// Update the current OTP.
const updateOtp = async (client, userId, otpHash) => {
    const result = await client.query(
        `UPDATE email_verification_otps
         SET
            otp_hash = $2,
            expires_at = NOW() + INTERVAL '5 minutes',
            attempts = 0,
            last_sent_at = NOW()
         WHERE user_id = $1
         RETURNING
            id,
            user_id,
            expires_at`,
        [userId, otpHash]
    );

    return result.rows[0] || null;
};

// Increment the number of failed attempts.
const incrementAttempts = async (client, userId) => {
    await client.query(
        `UPDATE email_verification_otps
         SET attempts = attempts + 1
         WHERE user_id = $1`,
        [userId]
    );
};

// Delete an OTP.
const deleteOtp = async (client, userId) => {
    await client.query(
        `DELETE FROM email_verification_otps
         WHERE user_id = $1`,
        [userId]
    );
};

module.exports = {
    findOtpByUserId,
    createOtp,
    updateOtp,
    incrementAttempts,
    deleteOtp,
};
