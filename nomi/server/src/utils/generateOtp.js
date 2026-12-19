const crypto = require('crypto');

const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const hashOtp = (otp) => {
  const secret = process.env.OTP_SECRET;

  if (!secret) {
    throw new Error('OTP_SECRET is not configured.');
  }

  return crypto
    .createHmac('sha256', secret)
    .update(otp)
    .digest('hex');
};

module.exports = {
  generateOtp,
  hashOtp,
};
