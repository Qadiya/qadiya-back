import bcrypt from "bcryptjs";
import prisma from "../../config/prisma.js";
import cloudinary from "../../utils/cloudinary.js";
import ApiError from "../../utils/appError.js";
import { generateOTP, generateOTPExpiration } from "../../utils/otp.js";
import { sendOTPEmail, resentPasswordOTPEmail } from "../../utils/email.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";
// register service
export const RegisterService = async (userData, file) => {
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: userData.email }, { mobile: userData.mobile }],
    },
  });

  if (existingUser) {
    throw new ApiError(409, "User already exists");
  }

  const role = userData.role.toUpperCase();

  let lawyerCard;

  if (role === "LAWYER") {
    if (!file) {
      throw new ApiError(400, "Lawyer card image is required");
    }

    const uploadedImage = await cloudinary.uploader.upload(
      `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
      { folder: "lawyerCard_images" },
    );

    lawyerCard = uploadedImage.secure_url;
  }

  const password = await bcrypt.hash(userData.password, 12);
  const otp = generateOTP();

  const otpExpiresAt = generateOTPExpiration();

  const user = await prisma.user.create({
    data: {
      name: userData.name,
      email: userData.email,
      mobile: userData.mobile,
      password,
      role,

      acceptedPrivacyPolicy: userData.acceptPrivacyPolicy,
      otp,
      otpExpiresAt,
      isEmailVerified: false,
      isActive: true,

      ...(role === "LAWYER"
        ? {
            lawyer: {
              create: { lawyerCard },
            },
          }
        : {
            client: {
              create: {},
            },
          }),
    },

    include: {
      client: true,
      lawyer: true,
    },
  });

  try {
    await sendOTPEmail(user.email, user.name, otp);
  } catch (error) {
    console.error("OTP Email Error:", error);

    await prisma.user.delete({
      where: {
        userId: user.userId,
      },
    });

    throw new ApiError(500, "Failed to send verification email");
  }

  return {
    user: {
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      is_verified: user.isEmailVerified,
      client: user.client,
      lawyer: user.lawyer,
    },
  };
};
// confirm email service
export const confirmUserEmail = async (email, otp) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (!user.otp || !user.otpExpiresAt) {
    throw new ApiError(
      400,
      "No OTP found for this user. Please request a new one.",
    );
  }

  if (user.otp !== otp) {
    throw new ApiError(400, "Invalid OTP");
  }
  const isOTPExpired = new Date() > user.otpExpiresAt;

  if (isOTPExpired) {
    throw new ApiError(400, "OTP has expired");
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, "Email is already verified");
  }

  await prisma.user.update({
    where: { email },
    data: { isEmailVerified: true, otp },
  });

  return {
    user: {
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: true,
    },
  };
};
// resend otp service
export const resendOTPService = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, "Email is already verified");
  }

  const otp = generateOTP();
  const otpExpiresAt = generateOTPExpiration();

  await prisma.user.update({
    where: { email },
    data: { otp, otpExpiresAt },
  });

  try {
    await sendOTPEmail(user.email, user.name, otp);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, "Failed to send verification email");
  }
};

// login service
export const loginService = async (email, password) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "invalid email or password");
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, "Email is not verified");
  }
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  await prisma.user.update({
    where: { userId: user.userId },
    data: { refreshToken: refreshToken },
  });
  return {
    accessToken: accessToken,
    refreshToken: refreshToken,
    user: {
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
  };
};

// refresh token service
export const refreshTokenService = async (refreshToken) => {
  try {
    const decoded = verifyRefreshToken(refreshToken);

    const user = await prisma.user.findUnique({
      where: { userId: decoded.userId },
    });

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(401, "Invalid or expired refresh token.");
  }
};

// forget password service
export const forgetPasswordService = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (!user.isEmailVerified) {
    throw new ApiError(403, "Email is not verified");
  }

  const otp = generateOTP();
  const otpExpiresAt = generateOTPExpiration();

  await prisma.user.update({
    where: { email },
    data: { resetPasswordOtp: otp, resetPasswordOtpExpiresAt: otpExpiresAt },
  });

  try {
    await resentPasswordOTPEmail(user.email, user.name, otp);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, "Failed to send OTP email");
  }
};

// verify otp of reset password

export const verifyResetPasswordOTPService = async (email, otp) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (!user.isEmailVerified) {
    throw new ApiError(403, "Email is not verified");
  }

  if (!user.resetPasswordOtp || !user.resetPasswordOtpExpiresAt) {
    throw new ApiError(
      400,
      "No OTP found for this user. Please request a new one.",
    );
  }

  if (user.resetPasswordOtp !== otp) {
    throw new ApiError(400, "Invalid OTP");
  }

  const isOTPExpired = new Date() > user.resetPasswordOtpExpiresAt;

  if (isOTPExpired) {
    throw new ApiError(400, "OTP has expired");
  }
};
// reset password service
export const resetPasswordService = async (
  email,
  newPassword,
  confirmPassword,
) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, "Passwords do not match");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { email },
    data: {
      password: hashedPassword,
      resetPasswordOtp: null,
      resetPasswordOtpExpiresAt: null,
    },
  });
};

// logout service
export const logoutService = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { userId },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (!user.refreshToken) {
    throw new ApiError(400, "User is already logged out");
  }

  await prisma.user.update({
    where: { userId },
    data: { refreshToken: null },
  });
};

// check token service

export const checkTokenService = async (user) => {
  return {
    valid: true,
    userId: user.userId,
    email: user.email,
    role: user.role,
  };
};
