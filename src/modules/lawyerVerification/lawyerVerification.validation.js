import { body, param, query } from "express-validator";

export const validateSubmitVerification = [
  body("yearsOfExperience")
    .optional({ values: "falsy" })
    .isInt({ min: 0, max: 80 })
    .withMessage("verification.validation.yearsOfExperienceRange")
    .toInt(),

  body("specializations")
    .exists()
    .withMessage("verification.validation.specializationsRequired")
    .bail()
    .customSanitizer((value) => {
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }

      return value;
    })
    .custom((value) => {
      if (!Array.isArray(value) || value.length === 0) {
        throw new Error("verification.validation.specializationsArray");
      }

      if (value.length > 20) {
        throw new Error("verification.validation.specializationsMax");
      }

      if (
        value.some(
          (item) =>
            typeof item !== "string" ||
            item.trim().length === 0 ||
            item.trim().length > 100,
        )
      ) {
        throw new Error("verification.validation.specializationItem");
      }

      const normalized = value.map((item) => item.trim().toLowerCase());

      if (new Set(normalized).size !== normalized.length) {
        throw new Error("verification.validation.specializationsDuplicate");
      }

      return true;
    }),

  body("specializations").customSanitizer((value) =>
    Array.isArray(value) ? value.map((item) => item.trim()) : value,
  ),
];

export const validateListVerifications = [
  query("status")
    .optional({ values: "falsy" })
    .trim()
    .toUpperCase()
    .isIn(["PENDING", "APPROVED", "REJECTED"])
    .withMessage("verification.validation.filterStatus"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("verification.validation.pagePositive")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("verification.validation.limitRange")
    .toInt(),
];

export const validateVerificationId = [
  param("verificationId")
    .isUUID()
    .withMessage("verification.validation.invalidId"),
];

export const validateReviewVerification = [
  param("verificationId")
    .isUUID()
    .withMessage("verification.validation.invalidId"),

  body("status")
    .trim()
    .toUpperCase()
    .isIn(["APPROVED", "REJECTED"])
    .withMessage("verification.validation.reviewStatus"),

  body("rejectionReason")
    .optional({ values: "null" })
    .isString()
    .withMessage("verification.validation.rejectionReasonString")
    .trim(),

  body("correctionNote")
    .optional({ values: "null" })
    .isString()
    .withMessage("verification.validation.correctionNoteString")
    .trim(),
];
