import { body } from "express-validator";

export const validateRegister = [
  body("name")
    .trim()
    .customSanitizer((value) => value.replace(/\s+/g, " "))
    .custom((value) => {
      const nameParts = value.split(" ").filter(Boolean);

      if (nameParts.length < 3) {
        return false;
      }

      return nameParts.every((part) =>
        /^[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*$/u.test(part),
      );
    })
    .withMessage("Name must contain at least three parts"),

  body("email")
    .isEmail()
    .withMessage("Invalid email format"),

  body("mobile")
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("password")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    )
    .withMessage(
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
    )
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters"),

  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),

  body("role")
    .isIn(["lawyer", "client"])
    .withMessage("Role must be lawyer or client"),

  body("acceptPrivacyPolicy")
    .toBoolean()
    .custom((value) => value === true)
    .withMessage("You must accept the privacy policy"),
];
export const validateConfirmEmail = [
  body("email")
    .isEmail()
    .withMessage("Invalid email format")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid email format"),
  body("otp")
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP must be 6 digits")
    .isNumeric()
    .withMessage("OTP must be numeric"),
];

export const validateResendOTP = [
  body("email")
    .isEmail()
    .notEmpty()
    .withMessage("email is required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid email format"),
];

export const validateLogin = [
  body("email")
    .isEmail()
    .notEmpty()
    .withMessage("email is required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid email format"),

  body("password").notEmpty().withMessage("Password is required"),
];

export const validateForgotPassword = [
  body("email")
    .isEmail()
    .notEmpty()
    .withMessage("email is required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid email format"),
];

export const validateOtpResetPassword = [
  body("email")
    .isEmail()
    .notEmpty()
    .withMessage("email is required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid email format"),

  body("otp")
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP must be 6 digits")
    .isNumeric()
    .withMessage("OTP must be numeric"),
];

export const validateResetPassword = [
  body("email")
    .isEmail()
    .notEmpty()
    .withMessage("email is required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid email format"),

  body("newPassword")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    )
    .withMessage(
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
    )
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters"),

  body("confirmPassword")
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("Passwords do not match"),
];
