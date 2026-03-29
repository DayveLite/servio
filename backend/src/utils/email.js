import nodemailer from 'nodemailer';
import env from '../config/env.js';

let transporter;

const initializeTransporter = async () => {
  if (env.NODE_ENV === 'development') {
    // Create test account in development
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } else {
    transporter = nodemailer.createTransport({
      service: env.EMAIL_SERVICE,
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASSWORD,
      },
    });
  }
};

await initializeTransporter();

export const sendVerificationEmail = async (email, code) => {
  const mailOptions = {
    from: env.EMAIL_FROM || env.EMAIL_USER,
    to: email,
    subject: 'Verify your Servio account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Email Verification</h2>
        <p>Thank you for signing up! Please use the following code to verify your email:</p>
        <div style="background: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
          <p style="font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 0; color: #333;">
            ${code}
          </p>
        </div>
        <p>This code will expire in ${env.OTP_EXPIRY_MINUTES} minutes.</p>
        <p style="color: #666; font-size: 12px;">
          If you didn't sign up for this account, you can safely ignore this email.
        </p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);

    // In development, log the preview URL
    if (env.NODE_ENV === 'development') {
      console.log('✉️  Ethereal email sent: %s', nodemailer.getTestMessageUrl(info));
    }

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send verification email');
  }
};

export const sendPasswordResetEmail = async (email, resetLink) => {
  const mailOptions = {
    from: env.EMAIL_FROM || env.EMAIL_USER,
    to: email,
    subject: 'Reset your Servio password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>We received a request to reset your password. Click the link below to reset it:</p>
        <p style="margin: 30px 0;">
          <a href="${resetLink}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
            Reset Password
          </a>
        </p>
        <p>Or copy this link: <a href="${resetLink}">${resetLink}</a></p>
        <p style="color: #666; font-size: 12px;">
          This link will expire in 1 hour. If you didn't request this, please ignore this email.
        </p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);

    if (env.NODE_ENV === 'development') {
      console.log('✉️  Ethereal email sent: %s', nodemailer.getTestMessageUrl(info));
    }

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send password reset email');
  }
};
