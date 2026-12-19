const transporter = require('../config/email');

const sendVerificationOtp = async (email, otp) => {
  const mailOptions = {
    from: {
      name: 'Nomi',
      address: process.env.EMAIL_USER,
    },
    to: email,
    subject: 'Nomi - Email Verification',
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif;">
          <h2>Verify your email</h2>

          <p>Thank you for registering with Nomi.</p>

          <p>Your verification code is:</p>

          <h1 style="letter-spacing: 8px;">
            ${otp}
          </h1>

          <p>This code expires in 5 minutes.</p>

          <p>If you did not create this account, you can ignore this email.</p>
        </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendVerificationOtp,
};