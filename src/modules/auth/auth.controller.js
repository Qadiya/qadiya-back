import { successResponse } from "../../utils/ApiResponse.js";
import {
  RegisterService,
  confirmUserEmail,
  resendOTPService,
  loginService,
} from "./auth.service.js";

export const RegisterController = async (req, res, next) => {
  try {
    const user = await RegisterService(req.body, req.file);
    return successResponse(res, "User registered successfully", user, 201);
  } catch (error) {
    next(error);
  }
};

export const ConfirmEmailController = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await confirmUserEmail(email);
    return successResponse(res, "Email confirmed successfully", user, 200);
  } catch (error) {
    next(error);
  }
};

export const ResendOTPController = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await resendOTPService(email);
    return successResponse(res, "OTP resent successfully", user, 200);
  } catch (error) {
    next(error);
  }
};

export const LoginController = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await loginService(email, password);
    return successResponse(res, "Login successful", user, 200);
  } catch (error) {
    next(error);
  }
};
