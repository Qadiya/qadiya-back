import bcrypt from "bcryptjs";
import prisma from "../../config/prisma.js";
import ApiError from "../../utils/appError.js";
import {
  generateOTP,
  generateOTPExpiration,
  hashOTP,
  verifyOTP,
} from "../../utils/otp.js";
import { sendOTPEmail, resentPasswordOTPEmail, sendChangeEmailOTPEmail, sendEmailChangedNotification } from "../../utils/email.js";
import { OTP } from "../../constants/constants.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";

// register service
export const RegisterService = async (userData) => {
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: userData.email }, { mobile: userData.mobile }],
    },
  });

  if (existingUser) {
    throw new ApiError(409, "auth.userAlreadyExists");
  }

  const role = userData.role.toUpperCase();

  const password = await bcrypt.hash(userData.password, 12);
  const otp = generateOTP();
  const hashedOTP = await hashOTP(otp);

  const otpExpiresAt = generateOTPExpiration();

  const user = await prisma.user.create({
    data: {
      name: userData.name,
      email: userData.email,
      mobile: userData.mobile,
      password,
      role,

      acceptedPrivacyPolicy: userData.acceptPrivacyPolicy,
      otp: hashedOTP,
      otpExpiresAt,
      isEmailVerified: false,
      isActive: true,

      ...(role === "LAWYER"
        ? {
            lawyer: {
              create: {},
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

    throw new ApiError(500, "auth.sendVerificationEmailFailed", null, {
      cause: error,
    });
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
    throw new ApiError(404, "auth.userNotFound");
  }
  if (user.isEmailVerified) {
    throw new ApiError(400, "auth.emailAlreadyVerified");
  }

  if (!user.otp || !user.otpExpiresAt) {
    throw new ApiError(400, "auth.otpNotFound");
  }

  const isOTPValid = await verifyOTP(otp, user.otp);

  if (!isOTPValid) {
    throw new ApiError(400, "auth.invalidOtp");
  }
  const isOTPExpired = new Date() > user.otpExpiresAt;

  if (isOTPExpired) {
    throw new ApiError(400, "auth.otpExpired");
  }

  await prisma.user.update({
    where: { email },
    data: { isEmailVerified: true, otp: null, otpExpiresAt: null },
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
    throw new ApiError(404, "auth.userNotFound");
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, "auth.emailAlreadyVerified");
  }

  const otp = generateOTP();
  const hashedOTP = await hashOTP(otp);
  const otpExpiresAt = generateOTPExpiration();

  await prisma.user.update({
    where: { email },
    data: { otp: hashedOTP, otpExpiresAt },
  });

  try {
    await sendOTPEmail(user.email, user.name, otp);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, "auth.sendVerificationEmailFailed", null, {
      cause: error,
    });
  }
};

// login service
export const loginService = async (email, password) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "auth.userNotFound");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "auth.invalidCredentials");
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, "auth.emailNotVerified");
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
      throw new ApiError(404, "auth.userNotFound");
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
    throw new ApiError(401, "auth.invalidRefreshToken", null, { cause: error });
  }
};

// forget password service
export const forgetPasswordService = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "auth.userNotFound");
  }
  if (!user.isEmailVerified) {
    throw new ApiError(403, "auth.emailNotVerified");
  }

  const otp = generateOTP();
  const hashedOTP = await hashOTP(otp);
  const otpExpiresAt = generateOTPExpiration();

  await prisma.user.update({
    where: { email },
    data: {
      resetPasswordOtp: hashedOTP,
      resetPasswordOtpExpiresAt: otpExpiresAt,
    },
  });

  try {
    await resentPasswordOTPEmail(user.email, user.name, otp);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, "auth.sendOtpEmailFailed", null, { cause: error });
  }
};

// verify otp of reset password
export const verifyResetPasswordOTPService = async (email, otp) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(404, "auth.userNotFound");
  }
  if (!user.isEmailVerified) {
    throw new ApiError(403, "auth.emailNotVerified");
  }

  if (!user.resetPasswordOtp || !user.resetPasswordOtpExpiresAt) {
    throw new ApiError(400, "auth.otpNotFound");
  }

  const isOTPValid = await verifyOTP(otp, user.resetPasswordOtp);

  if (!isOTPValid) {
    throw new ApiError(400, "auth.invalidOtp");
  }

  const isOTPExpired = new Date() > user.resetPasswordOtpExpiresAt;

  if (isOTPExpired) {
    throw new ApiError(400, "auth.otpExpired");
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
    throw new ApiError(404, "auth.userNotFound");
  }
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, "auth.passwordsDoNotMatch");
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
    throw new ApiError(404, "auth.userNotFound");
  }
  if (!user.refreshToken) {
    throw new ApiError(400, "auth.alreadyLoggedOut");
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

const clearPendingEmailFields = {
  pendingEmail: null,
  pendingEmailOtp: null,
  pendingEmailOtpExpiresAt: null,
  pendingEmailOtpAttempts: 0,
};

// request change email service
export const requestChangeEmailService = async (
  userId,
  newEmail,
  currentPassword,
) => {
  const normalizedNewEmail = newEmail.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { userId },
    select: {
      userId: true,
      name: true,
      email: true,
      password: true,
      isEmailVerified: true,
    },
  });

  if (!user) {
    throw new ApiError(404, "auth.userNotFound");
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, "auth.emailNotVerified");
  }

  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "auth.changeEmail.invalidCurrentPassword");
  }

  if (user.email.toLowerCase() === normalizedNewEmail) {
    throw new ApiError(400, "auth.changeEmail.sameAsCurrent");
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      email: normalizedNewEmail,
      NOT: { userId },
    },
    select: { userId: true },
  });

  if (existingUser) {
    throw new ApiError(409, "auth.changeEmail.emailInUse");
  }

  const otp = generateOTP();
  const hashedOTP = await hashOTP(otp);
  const otpExpiresAt = generateOTPExpiration();

  // Overwrites any previous pending email/OTP and resets attempt counter.
  await prisma.user.update({
    where: { userId },
    data: {
      pendingEmail: normalizedNewEmail,
      pendingEmailOtp: hashedOTP,
      pendingEmailOtpExpiresAt: otpExpiresAt,
      pendingEmailOtpAttempts: 0,
    },
  });

  try {
    await sendChangeEmailOTPEmail(normalizedNewEmail, user.name, otp);
  } catch (error) {
    console.error("Change Email OTP Delivery Error:", {
      name: error?.name,
      message: error?.message,
    });

    // Conditional rollback avoids clearing a newer concurrent request's OTP.
    await prisma.user.updateMany({
      where: {
        userId,
        pendingEmailOtp: hashedOTP,
      },
      data: clearPendingEmailFields,
    });

    throw new ApiError(500, "auth.sendVerificationEmailFailed", null, {
      cause: error,
    });
  }

  return {
    pendingEmail: normalizedNewEmail,
  };
};

// verify change email service
export const verifyChangeEmailService = async (userId, newEmail, otp) => {
  const normalizedNewEmail = newEmail.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { userId },
    select: {
      userId: true,
      name: true,
      email: true,
      role: true,
      isEmailVerified: true,
      pendingEmail: true,
      pendingEmailOtp: true,
      pendingEmailOtpExpiresAt: true,
      pendingEmailOtpAttempts: true,
    },
  });

  if (!user) {
    throw new ApiError(404, "auth.userNotFound");
  }

  if (
    !user.pendingEmail ||
    !user.pendingEmailOtp ||
    !user.pendingEmailOtpExpiresAt
  ) {
    throw new ApiError(400, "auth.changeEmail.noPendingRequest");
  }

  if (user.pendingEmail.toLowerCase() !== normalizedNewEmail) {
    throw new ApiError(400, "auth.changeEmail.emailMismatch");
  }

  if (user.pendingEmailOtpAttempts >= OTP.MAX_ATTEMPTS) {
    await prisma.user.updateMany({
      where: {
        userId,
        pendingEmailOtp: user.pendingEmailOtp,
      },
      data: clearPendingEmailFields,
    });
    throw new ApiError(429, "auth.changeEmail.tooManyAttempts");
  }

  const now = new Date();
  if (now > user.pendingEmailOtpExpiresAt) {
    await prisma.user.updateMany({
      where: {
        userId,
        pendingEmailOtp: user.pendingEmailOtp,
      },
      data: clearPendingEmailFields,
    });
    throw new ApiError(400, "auth.changeEmail.otpExpired");
  }

  const isOTPValid = await verifyOTP(otp, user.pendingEmailOtp);

  if (!isOTPValid) {
    const attemptsAfterFailure = await prisma.$transaction(async (tx) => {
      const incremented = await tx.user.updateMany({
        where: {
          userId,
          pendingEmail: user.pendingEmail,
          pendingEmailOtp: user.pendingEmailOtp,
          pendingEmailOtpExpiresAt: { gt: new Date() },
        },
        data: {
          pendingEmailOtpAttempts: { increment: 1 },
        },
      });

      if (incremented.count === 0) {
        return null;
      }

      const latest = await tx.user.findUnique({
        where: { userId },
        select: { pendingEmailOtpAttempts: true },
      });

      if (latest && latest.pendingEmailOtpAttempts >= OTP.MAX_ATTEMPTS) {
        await tx.user.updateMany({
          where: {
            userId,
            pendingEmailOtp: user.pendingEmailOtp,
          },
          data: clearPendingEmailFields,
        });
      }

      return latest?.pendingEmailOtpAttempts ?? null;
    });

    if (attemptsAfterFailure === null) {
      throw new ApiError(409, "auth.changeEmail.requestNoLongerValid");
    }

    if (attemptsAfterFailure >= OTP.MAX_ATTEMPTS) {
      throw new ApiError(429, "auth.changeEmail.tooManyAttempts");
    }

    throw new ApiError(400, "auth.changeEmail.invalidOtp");
  }

  const oldEmail = user.email;

  try {
    await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findFirst({
        where: {
          email: normalizedNewEmail,
          NOT: { userId },
        },
        select: { userId: true },
      });

      if (existingUser) {
        throw new ApiError(409, "auth.changeEmail.emailInUse");
      }

      // Atomic conditional update prevents OTP reuse and concurrent double-verification.
      const updated = await tx.user.updateMany({
        where: {
          userId,
          pendingEmail: user.pendingEmail,
          pendingEmailOtp: user.pendingEmailOtp,
          pendingEmailOtpExpiresAt: { gt: new Date() },
          pendingEmailOtpAttempts: { lt: OTP.MAX_ATTEMPTS },
        },
        data: {
          email: normalizedNewEmail,
          isEmailVerified: true,
          refreshToken: null,
          ...clearPendingEmailFields,
        },
      });

      if (updated.count === 0) {
        throw new ApiError(409, "auth.changeEmail.requestNoLongerValid");
      }
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error.code === "P2002") {
      throw new ApiError(409, "auth.changeEmail.emailInUse", null, {
        cause: error,
      });
    }

    throw error;
  }

  // Send security notice post-commit; never fail or roll back the committed email change.
  try {
    await sendEmailChangedNotification(oldEmail, user.name);
  } catch (error) {
    console.error("Email Changed Notification Error:", {
      name: error?.name,
      message: error?.message,
    });
  }

  return {
    user: {
      userId: user.userId,
      name: user.name,
      email: normalizedNewEmail,
      role: user.role,
      isEmailVerified: true,
    },
    reauthenticationRequired: true,
  };
};
