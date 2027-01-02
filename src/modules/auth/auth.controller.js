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
  requestChangeEmailService,
  verifyChangeEmailService,
} from "./auth.service.js";

export const RegisterController = async (req, res, next) => {
  try {
    const user = await RegisterService(req.body);
    return successResponse(res, "auth.registered", user, 201);
  } catch (error) {
    next(error);
  }
};

export const ConfirmEmailController = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const user = await confirmUserEmail(email, otp);
    return successResponse(res, "auth.emailConfirmed", user, 200);
  } catch (error) {
    next(error);
  }
};

export const ResendOTPController = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await resendOTPService(email);
    return successResponse(res, "auth.otpResent", user, 200);
  } catch (error) {
    next(error);
  }
};

export const LoginController = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await loginService(email, password);
    return successResponse(res, "auth.loginSuccess", user, 200);
  } catch (error) {
    next(error);
  }
};

export const refreshTokenController = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const user = await refreshTokenService(refreshToken);
    return successResponse(res, "auth.tokenRefreshed", user, 200);
  } catch (error) {
    next(error);
  }
};

export const ForgotPasswordController = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await forgetPasswordService(email);
    return successResponse(res, "auth.otpSent", user, 200);
  } catch (error) {
    next(error);
  }
};

export const verifyResetPasswordController = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const user = await verifyResetPasswordOTPService(email, otp);
    return successResponse(res, "auth.otpVerified", user, 200);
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
    return successResponse(res, "auth.passwordReset", user, 200);
  } catch (error) {
    next(error);
  }
};

export const LogoutController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const result = await logoutService(userId);
    return successResponse(res, "auth.logoutSuccess", result, 200);
  } catch (error) {
    next(error);
  }
};

export const checkTokenController = async (req, res, next) => {
  try {
    const result = await checkTokenService(req.user);
    return successResponse(res, "auth.tokenValid", result, 200);
  } catch (error) {
    next(error);
  }
};

export const requestChangeEmailController = async (req, res, next) => {
  try {
    const { newEmail, currentPassword } = req.body;
    const result = await requestChangeEmailService(
      req.user.userId,
      newEmail,
      currentPassword,
    );
    return successResponse(res, "auth.changeEmail.otpSent", result, 200);
  } catch (error) {
    next(error);
  }
};

export const verifyChangeEmailController = async (req, res, next) => {
  try {
    const { newEmail, otp } = req.body;
    const result = await verifyChangeEmailService(
      req.user.userId,
      newEmail,
      otp,
    );
    return successResponse(res, "auth.changeEmail.success", result, 200);
  } catch (error) {
    next(error);
  }
};
