import jwt from "jsonwebtoken";
import AppError from "../utils/appError.js";

/**
 * Generate Access Token
 */
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
    },
    process.env.AUTH_ACCESS_SECRET,
    {
      expiresIn: process.env.AUTH_ACCESS_EXPIRES_IN,
    },
  );
};

/**
 * Generate Refresh Token
 */
export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      user_id: user.user_id,
    },
    process.env.AUTH_REFRESH_SECRET,
    {
      expiresIn: process.env.AUTH_REFRESH_EXPIRES_IN,
    },
  );
};

/**
 * Verify Access Token
 */
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.AUTH_ACCESS_SECRET);
  } catch {
    throw new AppError("Invalid or expired access token.", 401);
  }
};

/**
 * Verify Refresh Token
 */
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.AUTH_REFRESH_SECRET);
  } catch {
    throw new AppError("Invalid or expired refresh token.", 401);
  }
};
