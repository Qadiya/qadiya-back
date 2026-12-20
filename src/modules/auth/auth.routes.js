import { Router } from "express";
import {
  RegisterController,
  ConfirmEmailController,
  ResendOTPController,
  LoginController,
} from "./auth.controller.js";
import {
  validateRegister,
  validateConfirmEmail,
  validateResendOTP,
  validateLogin,
} from "./auth.validation.js";
import upload from "../../middlewares/upload.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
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
export default router;

router.post("/resend-otp", validateResendOTP, validate, ResendOTPController);

router.post("/login", validateLogin, validate, LoginController);
