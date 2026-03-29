import db from '../../config/database.js';
import { hashPassword, comparePassword, generateOTP, getOTPExpiryDate, generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import { sendVerificationEmail } from '../../utils/email.js';
import { AppError } from '../../middleware/errorHandler.js';

export const register = async (data) => {
  const { fullName, email, password } = data;

  // Check if user already exists
  const existingUser = await db.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError('Email already registered', 409, 'EMAIL_ALREADY_EXISTS');
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await db.user.create({
    data: {
      email,
      fullName,
      password: hashedPassword,
    },
  });

  // Generate OTP
  const code = generateOTP();
  const expiresAt = getOTPExpiryDate();

  // Save OTP to database
  await db.emailVerification.create({
    data: {
      email,
      code,
      expiresAt,
      userId: user.id,
    },
  });

  // Send verification email
  await sendVerificationEmail(email, code);

  return {
    email: user.email,
    message: 'Registration successful. Please check your email to verify your account.',
  };
};

export const verifyEmail = async (data) => {
  const { email, code } = data;

  // Find verification record
  const verification = await db.emailVerification.findUnique({
    where: { email_code: { email, code } },
  });

  if (!verification) {
    throw new AppError('Invalid verification code', 400, 'INVALID_CODE');
  }

  // Check if code has expired
  if (new Date() > verification.expiresAt) {
    throw new AppError('Verification code has expired', 400, 'CODE_EXPIRED');
  }

  // Get user
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Update user to verified
  await db.user.update({
    where: { id: user.id },
    data: { isVerified: true },
  });

  // Delete verification records
  await db.emailVerification.deleteMany({ where: { email } });

  // Generate tokens
  const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
  const refreshToken = generateRefreshToken({ id: user.id });

  // Save refresh token to database
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await db.refreshToken.create({
    data: {
      token: refreshToken,
      expiresAt,
      userId: user.id,
    },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isVerified: true,
    },
    accessToken,
    refreshToken,
  };
};

export const resendVerification = async (data) => {
  const { email } = data;

  // Find user
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  if (user.isVerified) {
    throw new AppError('Email already verified', 400, 'ALREADY_VERIFIED');
  }

  // Delete old verification codes
  await db.emailVerification.deleteMany({ where: { email } });

  // Generate new OTP
  const code = generateOTP();
  const expiresAt = getOTPExpiryDate();

  // Save new OTP
  await db.emailVerification.create({
    data: {
      email,
      code,
      expiresAt,
      userId: user.id,
    },
  });

  // Send verification email
  await sendVerificationEmail(email, code);

  return {
    email,
    message: 'Verification code sent to your email',
  };
};

export const login = async (data) => {
  const { email, password } = data;

  // Find user
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  // Check if email is verified
  if (!user.isVerified) {
    throw new AppError('Email not verified. Please check your inbox.', 401, 'EMAIL_NOT_VERIFIED');
  }

  // Compare passwords
  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  // Generate tokens
  const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
  const refreshToken = generateRefreshToken({ id: user.id });

  // Save refresh token to database
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await db.refreshToken.create({
    data: {
      token: refreshToken,
      expiresAt,
      userId: user.id,
    },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isVerified: user.isVerified,
    },
    accessToken,
    refreshToken,
  };
};

export const logout = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token required', 400, 'TOKEN_REQUIRED');
  }

  // Delete refresh token from database
  await db.refreshToken.deleteMany({ where: { token: refreshToken } });

  return { message: 'Logged out successfully' };
};

export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token required', 400, 'TOKEN_REQUIRED');
  }

  try {
    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Check if token exists in database and hasn't expired
    const tokenRecord = await db.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!tokenRecord || new Date() > tokenRecord.expiresAt) {
      throw new AppError('Refresh token expired or invalid', 401, 'INVALID_TOKEN');
    }

    // Get user
    const user = await db.user.findUnique({ where: { id: decoded.id } });
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    // Generate new access token
    const newAccessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken: newAccessToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified,
      },
    };
  } catch (error) {
    throw new AppError('Invalid refresh token', 401, 'INVALID_TOKEN');
  }
};

export const getMe = async (userId) => {
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
};
