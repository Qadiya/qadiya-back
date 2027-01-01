import { OAuth2Client } from "google-auth-library";
import prisma from "../../config/prisma.js";
import AppError from "../../utils/appError.js";
import { hashPassword } from "../../constants/constants.js";
import { randomBytes } from "crypto";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyOAuthTempToken,
  generateOAuthTempToken,
} from "../../utils/jwt.js";
const googleClient = new OAuth2Client();

const toOAuthUser = (user) => ({
  userId: user.userId,
  name: user.name,
  email: user.email,
  mobile: user.mobile,
  role: user.role,
  image: user.image,
  acceptedPrivacyPolicy: user.acceptedPrivacyPolicy,
});

export const verifyGoogleToken = async (idToken) => {
  const audience = [
    process.env.GOOGLE_WEB_CLIENT_ID,
    process.env.GOOGLE_ANDROID_CLIENT_ID,
  ]
    .map((clientId) => clientId?.trim())
    .filter(Boolean);

  if (audience.length === 0) {
    throw new AppError(500, "Google OAuth client IDs are not configured");
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({ idToken, audience });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Wrong recipient")) {
      throw new AppError(
        401,
        "Google ID token audience does not match the configured Google client IDs",
      );
    }

    throw error;
  }

  const payload = ticket.getPayload();

  if (!payload || !payload.email || !payload.email_verified) {
    throw new Error("Invalid Google account");
  }

  return {
    providerId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name,
    image: payload.picture,
  };
};

export const authenticateWithGoogle = async (idToken) => {
  const googleUser = await verifyGoogleToken(idToken);

  // 1 Search for existing Google account
  const socialAccount = await prisma.socialAccount.findUnique({
    where: {
      provider_providerId: {
        provider: "GOOGLE",
        providerId: googleUser.providerId,
      },
    },
    include: {
      user: true,
    },
  });

  if (socialAccount) {
    const user = socialAccount.user;

    if (!user.isActive) {
      throw new Error("Account is inactive");
    }

    const accessToken = generateAccessToken(user);

    return {
      needsOnboarding: false,
      accessToken,
      user: toOAuthUser(user),
    };
  }

  // 2 Search by email
  const existingUser = await prisma.user.findUnique({
    where: {
      email: googleUser.email,
    },
  });

  if (existingUser) {
    if (!existingUser.isEmailVerified) {
      throw new Error("Email must be verified before linking");
    }

    if (!existingUser.isActive) {
      throw new Error("Account is inactive");
    }

    await prisma.socialAccount.create({
      data: {
        userId: existingUser.userId,
        provider: "GOOGLE",
        providerId: googleUser.providerId,
      },
    });

    return {
      needsOnboarding: false,
      accessToken: generateAccessToken(existingUser),
      user: toOAuthUser(existingUser),
    };
  }

  //user make register with google

  const tempToken = generateOAuthTempToken(googleUser);
  return {
    needsOnboarding: true,
    tempToken,
  };
};

export const completeGoogleRegistration = async ({
  tempToken,
  role,
  mobile,
  acceptPrivacyPolicy,
}) => {
  if (acceptPrivacyPolicy !== true) {
    throw new Error("You must accept the privacy policy");
  }
  const googleUser = verifyOAuthTempToken(tempToken);

  const randomPassword = randomBytes(32).toString("hex");
  const hashedPassword = await hashPassword(randomPassword);

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        name: googleUser.name,
        email: googleUser.email,
        mobile,
        password: hashedPassword,
        image: googleUser.image,
        role: role.toUpperCase(),
        isEmailVerified: true,
        acceptedPrivacyPolicy: acceptPrivacyPolicy,
      },
    });

    await tx.socialAccount.create({
      data: {
        userId: newUser.userId,
        provider: googleUser.provider,
        providerId: googleUser.providerId,
      },
    });

    return newUser;
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await prisma.user.update({
    where: { userId: user.userId },
    data: { refreshToken },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      userId: user.userId,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      image: user.image,
      acceptedPrivacyPolicy: user.acceptedPrivacyPolicy,
    },
  };
};
