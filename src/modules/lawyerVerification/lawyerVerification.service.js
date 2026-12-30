
import prisma from "../../config/prisma.js";
import cloudinary from "../../utils/cloudinary.js";
import ApiError from "../../utils/appError.js";

const requiredFileFields = [
  "lawyerCard",
  "identityProof",
  "professionalImage",
];

const verificationInclude = {
  lawyer: {
    select: {
      lawyerId: true,
      userId: true,
      yearsOfExperience: true,
      canPost: true,
      rating: true,
      specializations: {
        select: { specialization: true },
      },
      user: {
        select: {
          userId: true,
          name: true,
          email: true,
          mobile: true,
          image: true,
          location: true,
          role: true,
          isEmailVerified: true,
          isActive: true,
        },
      },
    },
  },
  admin: {
    select: {
      adminId: true,
      userId: true,
      user: {
        select: {
          userId: true,
          name: true,
          email: true,
        },
      },
    },
  },
};

const normalizeOptionalNote = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const getRequiredFiles = (files) => {
  const normalized = {};

  for (const field of requiredFileFields) {
    const fieldFiles = files?.[field];

    if (!Array.isArray(fieldFiles) || fieldFiles.length !== 1) {
      throw new ApiError(400, `Exactly one ${field} file is required`);
    }

    normalized[field] = fieldFiles[0];
  }

  return normalized;
};

const uploadVerificationFile = async (file, field) => {
  const isPdf = file.mimetype === "application/pdf";
  const resourceType = isPdf ? "raw" : "image";

  try {
    const result = await cloudinary.uploader.upload(
      `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
      {
        folder: `qadiya/lawyer-verification/${field}`,
        resource_type: resourceType,
      },
    );

    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType,
    };
  } catch (error) {
    console.error(`Cloudinary upload failed for ${field}:`, error);
    throw new ApiError(502, `Failed to upload ${field}`);
  }
};

const deleteCloudinaryFile = async (file) => {
  if (!file?.publicId) return;

  try {
    const result = await cloudinary.uploader.destroy(file.publicId, {
      resource_type: file.resourceType,
    });

    if (result.result !== "ok" && result.result !== "not found") {
      console.error("Cloudinary deletion was not confirmed:", {
        publicId: file.publicId,
        resourceType: file.resourceType,
        result: result.result,
      });
    }
  } catch (error) {
    // A deletion failure must not invalidate an already-committed DB transaction.
    console.error("Cloudinary deletion failed:", {
      publicId: file.publicId,
      resourceType: file.resourceType,
      error: error.message,
    });
  }
};

const deleteUploadedFiles = async (uploadedFiles) => {
  await Promise.all(
    uploadedFiles.map((file) => deleteCloudinaryFile(file)),
  );
};

const uploadAllVerificationFiles = async (files) => {
  const entries = Object.entries(files);

  const results = await Promise.allSettled(
    entries.map(async ([field, file]) => ({
      field,
      ...(await uploadVerificationFile(file, field)),
    })),
  );

  const uploaded = results
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);

  const failed = results.find((result) => result.status === "rejected");

  if (failed) {
    await deleteUploadedFiles(uploaded);
    throw failed.reason;
  }

  return Object.fromEntries(
    uploaded.map((file) => [file.field, file]),
  );
};

const normalizeSpecializations = (value) => {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ApiError(400, "At least one specialization is required");
  }

  if (value.length > 20) {
    throw new ApiError(400, "A maximum of 20 specializations is allowed");
  }

  const specializations = value.map((item) =>
    typeof item === "string" ? item.trim() : "",
  );

  if (
    specializations.some(
      (item) => item.length === 0 || item.length > 100,
    )
  ) {
    throw new ApiError(400, "Invalid specialization value");
  }

  const normalized = specializations.map((item) => item.toLowerCase());

  if (new Set(normalized).size !== normalized.length) {
    throw new ApiError(400, "Duplicate specializations are not allowed");
  }

  return specializations;
};

// Existing schema stores the URL and public_id, but not resource_type.
// Cloudinary URLs normally expose the resource type in their path.
const getResourceTypeFromUrl = (url) =>
  typeof url === "string" && url.includes("/raw/upload/")
    ? "raw"
    : "image";

const getPreviousUploadedFiles = (verification) => {
  if (!verification) return [];

  return requiredFileFields
    .map((field) => {
      const publicId = verification[`${field}PublicId`];
      const url = verification[field];

      if (!publicId) return null;

      return {
        publicId,
        resourceType: getResourceTypeFromUrl(url),
      };
    })
    .filter(Boolean);
};

const buildDocumentData = (uploadedFiles) => ({
  lawyerCard: uploadedFiles.lawyerCard.url,
  lawyerCardPublicId: uploadedFiles.lawyerCard.publicId,

  identityProof: uploadedFiles.identityProof.url,
  identityProofPublicId: uploadedFiles.identityProof.publicId,

  professionalImage: uploadedFiles.professionalImage.url,
  professionalImagePublicId: uploadedFiles.professionalImage.publicId,
});

export const submitLawyerVerificationService = async (
  userId,
  files,
  payload = {},
) => {
  const requiredFiles = getRequiredFiles(files);
  const specializations = normalizeSpecializations(payload.specializations);

  const user = await prisma.user.findUnique({
    where: { userId },
    select: {
      userId: true,
      role: true,
      lawyer: {
        include: { verification: true },
      },
    },
  });

  if (!user) throw new ApiError(404, "User not found");
  if (user.role !== "LAWYER") throw new ApiError(403, "Access denied");

  if (!user.lawyer) {
    throw new ApiError(
      409,
      "Lawyer profile is missing. Please contact support",
    );
  }

  const existingVerification = user.lawyer.verification;

  if (existingVerification?.status === "APPROVED") {
    throw new ApiError(409, "Lawyer is already verified");
  }

  if (existingVerification?.status === "PENDING") {
    throw new ApiError(
      409,
      "Verification request is already pending review",
    );
  }

  const previousFiles = getPreviousUploadedFiles(existingVerification);
  const uploadedFiles = await uploadAllVerificationFiles(requiredFiles);

  const yearsOfExperience =
    payload.yearsOfExperience === undefined ||
    payload.yearsOfExperience === ""
      ? undefined
      : Number(payload.yearsOfExperience);

  const isResubmission = Boolean(existingVerification);

  let verification;

  try {
    verification = await prisma.$transaction(async (tx) => {
      // Recheck status to reduce the risk of concurrent submissions.
      const current = await tx.lawyerVerification.findUnique({
        where: { lawyerId: user.lawyer.lawyerId },
      });

      if (current?.status === "APPROVED") {
        throw new ApiError(409, "Lawyer is already verified");
      }

      if (current?.status === "PENDING") {
        throw new ApiError(
          409,
          "Verification request is already pending review",
        );
      }

      await tx.lawyer.update({
        where: { lawyerId: user.lawyer.lawyerId },
        data: {
          ...(yearsOfExperience !== undefined
            ? { yearsOfExperience }
            : {}),
          specializations: {
            deleteMany: {},
            create: specializations.map((specialization) => ({
              specialization,
            })),
          },
        },
      });

      const documentData = buildDocumentData(uploadedFiles);

      if (current) {
        return tx.lawyerVerification.update({
          where: { verificationId: current.verificationId },
          data: {
            ...documentData,
            adminId: null,
            status: "PENDING",
            submittedAt: new Date(),
            reviewedAt: null,
            correctionNote: null,
            rejectionReason: null,
          },
          include: verificationInclude,
        });
      }

      return tx.lawyerVerification.create({
        data: {
          lawyerId: user.lawyer.lawyerId,
          status: "PENDING",
          submittedAt: new Date(),
          ...documentData,
        },
        include: verificationInclude,
      });
    });
  } catch (error) {
    // DB did not commit: remove the newly uploaded files.
    await deleteUploadedFiles(Object.values(uploadedFiles));
    throw error;
  }

  // DB committed successfully: now remove the previous Cloudinary files.
  // Missing public_ids on older records are skipped safely.
  await deleteUploadedFiles(previousFiles);

  return {
    isResubmission,
    verification,
  };
};

export const getMyVerificationStatusService = async (userId) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: { userId },
    select: {
      lawyerId: true,
      yearsOfExperience: true,
      canPost: true,
      rating: true,
      specializations: {
        select: { specialization: true },
      },
      verification: {
        select: {
          verificationId: true,
          lawyerId: true,
          status: true,
          submittedAt: true,
          reviewedAt: true,
          correctionNote: true,
          rejectionReason: true,
          lawyerCard: true,
          identityProof: true,
          professionalImage: true,
          updatedAt: true,
        },
      },
    },
  });

  if (!lawyer || !lawyer.verification) {
    return {
      hasSubmitted: false,
      canPost: lawyer?.canPost ?? false,
      specializations: lawyer?.specializations ?? [],
      verification: null,
    };
  }

  return {
    hasSubmitted: true,
    canPost: lawyer.canPost,
    specializations: lawyer.specializations,
    verification: lawyer.verification,
  };
};

export const listLawyerVerificationsService = async (query = {}) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;
  const where = query.status ? { status: query.status } : {};

  const [items, total] = await Promise.all([
    prisma.lawyerVerification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { submittedAt: "desc" },
      include: verificationInclude,
    }),
    prisma.lawyerVerification.count({ where }),
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getLawyerVerificationByIdService = async (verificationId) => {
  const verification = await prisma.lawyerVerification.findUnique({
    where: { verificationId },
    include: verificationInclude,
  });

  if (!verification) {
    throw new ApiError(404, "Lawyer verification request not found");
  }

  return verification;
};

export const reviewLawyerVerificationService = async (
  adminUserId,
  verificationId,
  payload,
) => {
  const user = await prisma.user.findUnique({
    where: { userId: adminUserId },
    select: {
      userId: true,
      role: true,
    },
  });

  if (!user || user.role !== "ADMIN") {
    throw new ApiError(403, "Admin profile access required");
  }

  const nextStatus = payload.status;
  const rejectionReason = normalizeOptionalNote(payload.rejectionReason);
  const correctionNote = normalizeOptionalNote(payload.correctionNote);

  return prisma.$transaction(async (tx) => {
    const admin = await tx.admin.upsert({
      where: { userId: adminUserId },
      update: {},
      create: { userId: adminUserId },
    });

    const updateResult = await tx.lawyerVerification.updateMany({
      where: {
        verificationId,
        status: "PENDING",
      },
      data: {
        adminId: admin.adminId,
        status: nextStatus,
        reviewedAt: new Date(),
        rejectionReason,
        correctionNote,
      },
    });

    if (updateResult.count === 0) {
      const existing = await tx.lawyerVerification.findUnique({
        where: { verificationId },
        select: { verificationId: true },
      });

      if (!existing) {
        throw new ApiError(404, "Lawyer verification request not found");
      }

      throw new ApiError(
        409,
        "Only pending verification requests can be reviewed",
      );
    }

    // Verification review intentionally does not modify Lawyer.canPost.
    return tx.lawyerVerification.findUnique({
      where: { verificationId },
      include: verificationInclude,
    });
  });
};
