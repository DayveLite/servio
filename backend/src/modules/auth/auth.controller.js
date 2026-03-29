import * as authService from './auth.service.js';
import * as authValidators from './auth.validators.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const registerController = asyncHandler(async (req, res, next) => {
  const data = authValidators.validate(authValidators.registerSchema)(req.body);

  const result = await authService.register(data);

  res.status(201).json({
    success: true,
    data: result,
  });
});

export const verifyEmailController = asyncHandler(async (req, res, next) => {
  const data = authValidators.validate(authValidators.verifyEmailSchema)(req.body);

  const result = await authService.verifyEmail(data);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const resendVerificationController = asyncHandler(async (req, res, next) => {
  const data = authValidators.validate(authValidators.resendVerificationSchema)(req.body);

  const result = await authService.resendVerification(data);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const loginController = asyncHandler(async (req, res, next) => {
  const data = authValidators.validate(authValidators.loginSchema)(req.body);

  const result = await authService.login(data);

  // Set refresh token as httpOnly cookie
  res.cookie('servio_refresh', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.status(200).json({
    success: true,
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const logoutController = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies.servio_refresh;

  await authService.logout(refreshToken);

  res.clearCookie('servio_refresh');

  res.status(200).json({
    success: true,
    data: {
      message: 'Logged out successfully',
    },
  });
});

export const refreshTokenController = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies.servio_refresh;

  const result = await authService.refreshAccessToken(refreshToken);

  // Optionally update the refresh token cookie
  res.cookie('servio_refresh', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getMeController = asyncHandler(async (req, res, next) => {
  const result = await authService.getMe(req.user.id);

  res.status(200).json({
    success: true,
    data: result,
  });
});
