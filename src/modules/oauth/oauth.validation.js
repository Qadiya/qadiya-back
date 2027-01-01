import { body } from "express-validator";

export const validateGoogleToken = [
  body("idToken").trim().notEmpty().withMessage("Google ID token is required"),
];

export const completeGoogleRegistrationValidation = [
  body("tempToken")
    .trim()
    .notEmpty()
    .withMessage("Temporary token is required"),

  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(["client", "lawyer"])
    .withMessage("Role must be client or lawyer"),

  body("mobile")
    .trim()
    .notEmpty()
    .withMessage("Mobile number is required")
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian mobile number"),

  body("acceptPrivacyPolicy")
    .custom((value) => value === true)
    .withMessage("You must accept the privacy policy"),
];
