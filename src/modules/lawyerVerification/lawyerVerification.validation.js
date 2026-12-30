import { body, param, query } from "express-validator";

export const validateSubmitVerification = [
  body("yearsOfExperience")
    .optional({ values: "falsy" })
    .isInt({ min: 0, max: 80 })
    .withMessage("Years of experience must be an integer between 0 and 80")
    .toInt(),

  body("specializations")
    .exists()
    .withMessage("Specializations are required")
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
        throw new Error("Provide at least one specialization as a JSON array");
      }

      if (value.length > 20) {
        throw new Error("You can provide at most 20 specializations");
      }

      if (
        value.some(
          (item) =>
            typeof item !== "string" ||
            item.trim().length === 0 ||
            item.trim().length > 100,
        )
      ) {
        throw new Error(
          "Each specialization must be a non-empty string of at most 100 characters",
        );
      }

      const normalized = value.map((item) => item.trim().toLowerCase());

      if (new Set(normalized).size !== normalized.length) {
        throw new Error("Duplicate specializations are not allowed");
      }

      return true;
    }),

  body("specializations").customSanitizer((value) =>
    Array.isArray(value)
      ? value.map((item) => item.trim())
      : value,
  ),
];

export const validateListVerifications = [
  query("status")
    .optional({ values: "falsy" })
    .trim()
    .toUpperCase()
    .isIn(["PENDING", "APPROVED", "REJECTED"])
    .withMessage("Status must be PENDING, APPROVED, or REJECTED"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50")
    .toInt(),
];

export const validateVerificationId = [
  param("verificationId")
    .isUUID()
    .withMessage("Invalid verification ID"),
];

export const validateReviewVerification = [
  param("verificationId")
    .isUUID()
    .withMessage("Invalid verification ID"),

  body("status")
    .trim()
    .toUpperCase()
    .isIn(["APPROVED", "REJECTED"])
    .withMessage("Status must be APPROVED or REJECTED"),

  body("rejectionReason")
    .optional({ values: "null" })
    .isString()
    .withMessage("Rejection reason must be a string")
    .trim(),

  body("correctionNote")
    .optional({ values: "null" })
    .isString()
    .withMessage("Correction note must be a string")
    .trim(),
];
