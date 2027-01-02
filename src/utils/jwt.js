import jwt from "jsonwebtoken";
import AppError from "../utils/appError.js";

const getRequiredEnv = (name) => {
  const value = process.env[name];

  if (!value) {
    throw new AppError(500, "common.internalServerError", null, {
      isOperational: false,
      cause: new Error(`${name} is not configured`),
    });
  }

  return value;
};

/**
 * Generate Access Token
 */
export const generateAccessToken = (user) => {
  const secret = getRequiredEnv("AUTH_ACCESS_SECRET");
  const expiresIn = getRequiredEnv("AUTH_ACCESS_EXPIRES_IN");

  return jwt.sign(
    {
      userId: user.userId,
      email: user.email,
      role: user.role,
    },
    secret,
    {
      expiresIn,
    },
  );
};

/**
 * Generate Refresh Token
 */
export const generateRefreshToken = (user) => {
  const secret = getRequiredEnv("AUTH_REFRESH_SECRET");
  const expiresIn = getRequiredEnv("AUTH_REFRESH_EXPIRES_IN");

  return jwt.sign(
    {
      userId: user.userId,
    },
    secret,
    {
      expiresIn,
    },
  );
};

/**
 * Verify Access Token
 */
export const verifyAccessToken = (token) => {
  const secret = getRequiredEnv("AUTH_ACCESS_SECRET");

  try {
    return jwt.verify(token, secret);
  } catch (error) {
    throw new AppError(401, "auth.invalidAccessToken", null, { cause: error });
  }
};

/**
 * Verify Refresh Token
 */
export const verifyRefreshToken = (token) => {
  const secret = getRequiredEnv("AUTH_REFRESH_SECRET");

  try {
    return jwt.verify(token, secret);
  } catch (error) {
    throw new AppError(401, "auth.invalidRefreshToken", null, { cause: error });
  }
};
