import jwt from "jsonwebtoken";
import AppError from "../utils/appError.js";

const getRequiredEnv = (name) => {
  const value = process.env[name];

  if (!value) {
    throw new AppError(500, `${name} is not configured`);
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

// generate oauth token
export const generateOAuthTempToken = (googleUser) => {
  const secret = getRequiredEnv("AUTH_ACCESS_SECRET");

  return jwt.sign(
    {
      provider: "GOOGLE",
      providerId: googleUser.providerId,
      email: googleUser.email,
      name: googleUser.name,
      image: googleUser.image,
      purpose: "OAUTH_ONBOARDING",
    },
    secret,
    {
      expiresIn: "10m",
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
  } catch {
    throw new AppError(401, "Invalid or expired access token.");
  }
};

//verify oauth token
export const verifyOAuthTempToken = (tempToken) => {
  const secret = getRequiredEnv("AUTH_ACCESS_SECRET");
  try {
    return jwt.verify(tempToken, secret);
  } catch {
    throw new AppError(401, "Invalid or expired refresh token.");
  }
};

/**
 * Verify Refresh Token
 */
export const verifyRefreshToken = (token) => {
  const secret = getRequiredEnv("AUTH_REFRESH_SECRET");

  try {
    return jwt.verify(token, secret);
  } catch {
    throw new AppError(401, "Invalid or expired refresh token.");
  }
};
