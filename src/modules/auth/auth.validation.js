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
    .withMessage("auth.validation.nameMinParts"),

  body("email")
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail"),

  body("mobile")
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("auth.validation.invalidEgyptianPhone"),

  body("password")
    .isLength({ min: 8 })
    .withMessage("auth.validation.passwordMinLength")
    .bail()
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    )
    .withMessage("auth.validation.passwordComplexity"),

  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("auth.passwordsDoNotMatch"),

  body("role")
    .isIn(["lawyer", "client"])
    .withMessage("auth.validation.roleInvalid"),

  body("acceptPrivacyPolicy")
    .toBoolean()
    .custom((value) => value === true)
    .withMessage("auth.validation.privacyPolicyRequired"),
];

export const validateConfirmEmail = [
  body("email")
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("auth.validation.invalidEmail"),

  body("otp")
    .isLength({ min: 6, max: 6 })
    .withMessage("auth.validation.otpLength")
    .bail()
    .isNumeric()
    .withMessage("auth.validation.otpNumeric"),
];

export const validateResendOTP = [
  body("email")
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("auth.validation.invalidEmail"),
];

export const validateLogin = [
  body("email")
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("auth.validation.invalidEmail"),

  body("password").notEmpty().withMessage("auth.validation.passwordRequired"),
];

export const validateForgotPassword = [
  body("email")
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("auth.validation.invalidEmail"),
];

export const validateOtpResetPassword = [
  body("email")
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("auth.validation.invalidEmail"),

  body("otp")
    .isLength({ min: 6, max: 6 })
    .withMessage("auth.validation.otpLength")
    .bail()
    .isNumeric()
    .withMessage("auth.validation.otpNumeric"),
];

export const validateResetPassword = [
  body("email")
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("auth.validation.invalidEmail"),

  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("auth.validation.passwordMinLength")
    .bail()
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    )
    .withMessage("auth.validation.passwordComplexity"),

  body("confirmPassword")
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("auth.passwordsDoNotMatch"),
];

export const validateRequestChangeEmail = [
  body("newEmail")
    .trim()
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .toLowerCase(),

  body("currentPassword")
    .isString()
    .withMessage("auth.changeEmail.currentPasswordRequired")
    .bail()
    .notEmpty()
    .withMessage("auth.changeEmail.currentPasswordRequired"),
];

export const validateVerifyChangeEmail = [
  body("newEmail")
    .trim()
    .notEmpty()
    .withMessage("auth.validation.emailRequired")
    .bail()
    .isEmail()
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("auth.validation.invalidEmail")
    .bail()
    .toLowerCase(),

  body("otp")
    .trim()
    .isLength({ min: 6, max: 6 })
    .withMessage("auth.validation.otpLength")
    .bail()
    .isNumeric()
    .withMessage("auth.validation.otpNumeric"),
];
