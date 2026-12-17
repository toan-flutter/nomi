const transporter = require('../config/email');

// Send an email verification OTP.
const sendVerificationOtp = async (email, otp) => {
    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: 'Verify your Nomi account',
        html: `
            <div>
                <h2>Email Verification</h2>
                <p>Your verification code is:</p>
                <h1>${otp}</h1>
                <p>This code expires in 5 minutes.</p>
            </div>
        `,
    });
};

module.exports = {
    sendVerificationOtp,
};
