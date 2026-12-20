import { Router } from "express";
import {
  RegisterController,
  ConfirmEmailController,
  ResendOTPController,
  LoginController,
  refreshTokenController,
  ForgotPasswordController,
  ResetPasswordController,
  verifyResetPasswordController,
  LogoutController,
  checkTokenController,
} from "./auth.controller.js";
import {
  validateRegister,
  validateConfirmEmail,
  validateResendOTP,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateOtpResetPassword,
} from "./auth.validation.js";
import upload from "../../middlewares/upload.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { authenticate } from "../../middlewares/authenticate.middleware.js";
const router = Router();

router.post(
  "/register",
  upload.single("lawyerCard"),
  validateRegister,
  validate,
  RegisterController,
);

router.post(
  "/confirm-email",
  validateConfirmEmail,
  validate,
  ConfirmEmailController,
);

router.post("/resend-otp", validateResendOTP, validate, ResendOTPController);

router.post("/login", validateLogin, validate, LoginController);

router.post("/refresh-token", refreshTokenController);

router.post(
  "/forgot-password",
  validateForgotPassword,
  validate,
  ForgotPasswordController,
);
router.post(
  "/verify-reset-password",
  validateOtpResetPassword,
  validate,
  verifyResetPasswordController,
);

router.post(
  "/reset-password",
  validateResetPassword,
  validate,
  ResetPasswordController,
);

router.post("/logout", authenticate, LogoutController);

router.get("/check-token", authenticate, checkTokenController);

export default router;
