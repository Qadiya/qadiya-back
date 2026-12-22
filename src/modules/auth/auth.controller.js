import { successResponse } from "../../utils/ApiResponse.js";
import {
  RegisterService,
  confirmUserEmail,
  resendOTPService,
  loginService,
  refreshTokenService,
  forgetPasswordService,
  resetPasswordService,
  verifyResetPasswordOTPService,
  logoutService,
  checkTokenService,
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
    const { email, otp } = req.body;
    const user = await confirmUserEmail(email, otp);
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

export const refreshTokenController = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const user = await refreshTokenService(refreshToken);
    return successResponse(res, "Token refreshed successfully", user, 200);
  } catch (error) {
    next(error);
  }
};

export const ForgotPasswordController = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await forgetPasswordService(email);
    return successResponse(res, "OTP sent successfully", user, 200);
  } catch (error) {
    next(error);
  }
};
export const verifyResetPasswordController = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const user = await verifyResetPasswordOTPService(email, otp);
    return successResponse(res, "OTP verified successfully", user, 200);
  } catch (error) {
    next(error);
  }
};

export const ResetPasswordController = async (req, res, next) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;
    const user = await resetPasswordService(
      email,
      newPassword,
      confirmPassword,
    );
    return successResponse(res, "Password reset successfully", user, 200);
  } catch (error) {
    next(error);
  }
};

export const LogoutController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const result = await logoutService(userId);
    return successResponse(res, "Logout successful", result, 200);
  } catch (error) {
    next(error);
  }
};

export const checkTokenController = async (req, res, next) => {
  try {
    const result = await checkTokenService(req.user);
    return successResponse(res, "Token is valid.", result);
  } catch (error) {
    next(error);
  }
};
