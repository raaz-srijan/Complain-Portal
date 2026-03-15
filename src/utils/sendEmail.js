const { transporter } = require("./transporter");

async function sendVerificationEmail(recipientEmail, token) {
  const verificationUrl = `${process.env.FRONTEND_URL}/users/verify/${token}`;

  const subject = "Verify Your Email – Complaint Portal";

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;padding:32px;border:1px solid #E5E7EB;border-radius:12px;background:#F5F7FA;">
    
    <h2 style="color:#0F4C81;margin-bottom:8px;">
      Welcome to Complaint Portal
    </h2>

    <p style="color:#111827;margin-bottom:24px;font-size:15px;line-height:1.5;">
      Thank you for registering. Please verify your email address to activate your account and begin submitting complaints.
    </p>

    <a href="${verificationUrl}"
       style="display:inline-block;background:#0F4C81;color:#FFFFFF;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">
      Verify Email Address
    </a>

    <p style="margin-top:24px;font-size:14px;color:#374151;">
      If the button above doesn't work, copy and paste this link into your browser:
    </p>

    <a href="${verificationUrl}" style="color:#0F4C81;word-break:break-all;font-size:14px;">
      ${verificationUrl}
    </a>

    <hr style="border:none;border-top:1px solid #E5E7EB;margin:32px 0;">

    <p style="font-size:13px;color:#6B7280;">
      If you did not create an account on the Complaint Portal, you can safely ignore this email.
    </p>

    <p style="margin-top:16px;font-size:12px;color:#EAB308;font-weight:600;">
      Complaint Portal Security Team
    </p>

  </div>
  `;

  const text = `
Welcome to Complaint Portal

Please verify your email by clicking the link below:

${verificationUrl}

If you did not create this account, you can safely ignore this email.
`;

  const mailOptions = {
    from: process.env.SMTP_EMAIL,
    to: recipientEmail,
    subject,
    text,
    html,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Verification email sent to", recipientEmail);
  } catch (error) {
    console.error("Failed to send verification email:", error.message);
    console.error(error.stack);
  }
}

async function sendPasswordResetEmail(recipientEmail, token) {
  const resetUrl = `${process.env.FRONTEND_URL}/users/reset-password/${token}`;
  const subject = "Reset Your Password – Complaint Portal";

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;padding:32px;border:1px solid #E5E7EB;border-radius:12px;background:#F5F7FA;">
    
    <h2 style="color:#0F4C81;margin-bottom:8px;">
      Password Reset Request
    </h2>

    <p style="color:#111827;margin-bottom:24px;font-size:15px;line-height:1.5;">
      We received a request to reset your password. Click the button below to create a new password.
    </p>

    <a href="${resetUrl}"
       style="display:inline-block;background:#0F4C81;color:#FFFFFF;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">
      Reset Password
    </a>

    <p style="margin-top:24px;font-size:14px;color:#374151;">
      If the button above doesn't work, copy and paste this link into your browser:
    </p>

    <a href="${resetUrl}" style="color:#0F4C81;word-break:break-all;font-size:14px;">
      ${resetUrl}
    </a>

    <hr style="border:none;border-top:1px solid #E5E7EB;margin:32px 0;">

    <p style="font-size:13px;color:#6B7280;">
      If you didn't request this password reset, you can safely ignore this email.
    </p>

    <p style="margin-top:16px;font-size:12px;color:#EAB308;font-weight:600;">
      Complaint Portal Security Team
    </p>

  </div>
  `;

  const text = `
Password Reset Request

Click the link below to reset your password:

${resetUrl}

If you didn't request this, you can safely ignore this email.
`;

  const mailOptions = {
    from: process.env.SMTP_EMAIL,
    to: recipientEmail,
    subject,
    text,
    html,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Password reset email sent to", recipientEmail);
  } catch (error) {
    console.error("Failed to send password reset email:", error.message);
  }
}

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
};