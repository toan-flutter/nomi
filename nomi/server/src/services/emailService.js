const transporter = require('../config/email');

// Send verification OTP.
const sendVerificationOtp = async (email, otp) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Verify your Nomi account',

    text: `Your verification code is ${otp}. It expires in 5 minutes.`,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto;">
        <h2>Verify your Nomi account</h2>

        <p>Your verification code is:</p>

        <h1 style="letter-spacing: 8px;">
          ${otp}
        </h1>

        <p>This code expires in 5 minutes.</p>

        <p>Please do not share this code with anyone.</p>
      </div>
    `,
  });
};

module.exports = {
  sendVerificationOtp,
};