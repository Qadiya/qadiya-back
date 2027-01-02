import prisma from "../../config/prisma.js";
import ApiError from "../../utils/appError.js";

const profileSelect = {
  userId: true,
  name: true,
  email: true,
  mobile: true,
  image: true,
  location: true,
  role: true,
  isEmailVerified: true,
  createdAt: true,
};

const allowedFields = ["name", "mobile", "image", "location"];

export const getMyProfileService = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { userId },
    select: {
      ...profileSelect,
      lawyer: {
        select: {
          lawyerId: true,
          yearsOfExperience: true,
          canPost: true,
          rating: true,
          specializations: {
            select: { specialization: true },
          },
        },
      },
      client: {
        select: { clientId: true },
      },
    },
  });

  if (!user) {
    throw new ApiError(404, "profile.notFound");
  }

  return user;
};

export const updateMyProfileService = async (userId, data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new ApiError(400, "profile.emptyUpdate");
  }

  const receivedFields = Object.keys(data);

  if (receivedFields.length === 0) {
    throw new ApiError(400, "profile.emptyUpdate");
  }

  const invalidFields = receivedFields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw new ApiError(400, "profile.unsupportedFields");
  }

  try {
    return await prisma.user.update({
      where: { userId },
      data,
      select: profileSelect,
    });
  } catch (error) {
    if (error.code === "P2002") {
      const target = error.meta?.target;
      const isMobileConflict = Array.isArray(target)
        ? target.includes("mobile")
        : typeof target === "string" && target.includes("mobile");

      if (isMobileConflict) {
        throw new ApiError(409, "profile.mobileInUse", null, { cause: error });
      }

      throw new ApiError(409, "db.uniqueConflict", null, { cause: error });
    }

    if (error.code === "P2025") {
      throw new ApiError(404, "profile.notFound", null, { cause: error });
    }

    throw error;
  }
};
