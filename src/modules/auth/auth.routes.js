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
  requestChangeEmailController,
  verifyChangeEmailController,
} from "./auth.controller.js";
import {
  validateRegister,
  validateConfirmEmail,
  validateResendOTP,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateOtpResetPassword,
  validateRequestChangeEmail,
  validateVerifyChangeEmail,
} from "./auth.validation.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { authenticate } from "../../middlewares/authenticate.middleware.js";
const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Register a lawyer or client
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - mobile
 *               - password
 *               - confirmPassword
 *               - role
 *               - acceptPrivacyPolicy
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ahmed Mohamed
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@example.com
 *               mobile:
 *                 type: string
 *                 example: "01012345678"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "Password1!"
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *                 example: "Password1!"
 *               role:
 *                 type: string
 *                 enum: [lawyer, client]
 *                 example: lawyer
 *               acceptPrivacyPolicy:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error
 */
router.post(
  "/register",
  validateRegister,
  validate,
  RegisterController,
);

/**
 * @swagger
 * /api/auth/confirm-email:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Confirm an email address using an OTP
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email confirmed successfully
 *       400:
 *         description: Invalid or expired OTP
 */
router.post(
  "/confirm-email",
  validateConfirmEmail,
  validate,
  ConfirmEmailController,
);

/**
 * @swagger
 * /api/auth/resend-otp:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Resend an email confirmation OTP
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@example.com
 *     responses:
 *       200:
 *         description: OTP resent successfully
 *       404:
 *         description: User not found
 */
router.post("/resend-otp", validateResendOTP, validate, ResendOTPController);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Log in and receive authentication tokens
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "Password1!"
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid email or password
 */
router.post("/login", validateLogin, validate, LoginController);

/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Refresh an access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *       401:
 *         description: Invalid or expired refresh token
 */
router.post("/refresh-token", refreshTokenController);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Send a password-reset OTP
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@example.com
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       404:
 *         description: User not found
 */
router.post(
  "/forgot-password",
  validateForgotPassword,
  validate,
  ForgotPasswordController,
);

/**
 * @swagger
 * /api/auth/verify-reset-password:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Verify a password-reset OTP
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Invalid or expired OTP
 */
router.post(
  "/verify-reset-password",
  validateOtpResetPassword,
  validate,
  verifyResetPasswordController,
);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Reset a user's password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, newPassword, confirmPassword]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@example.com
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 example: "NewPassword1!"
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *                 example: "NewPassword1!"
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Password validation failed
 *       404:
 *         description: User not found
 */
router.post(
  "/reset-password",
  validateResetPassword,
  validate,
  ResetPasswordController,
);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Logout the authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *       401:
 *         description: Missing or invalid access token
 */
router.post("/logout", authenticate, LogoutController);

/**
 * @swagger
 * /api/auth/check-token:
 *   get:
 *     tags:
 *       - Auth
 *     summary: Check whether the access token is valid
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token is valid
 *       401:
 *         description: Missing or invalid access token
 */
router.get("/check-token", authenticate, checkTokenController);

/**
 * @swagger
 * /api/auth/change-email/request:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Request an email change by sending an OTP to the new email address
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [newEmail, currentPassword]
 *             properties:
 *               newEmail:
 *                 type: string
 *                 format: email
 *                 example: new.email@example.com
 *               currentPassword:
 *                 type: string
 *                 format: password
 *                 example: "Password1!"
 *     responses:
 *       200:
 *         description: Verification code sent to the new email address
 *       400:
 *         description: Validation failed or new email matches current email
 *       401:
 *         description: Authentication required or current password incorrect
 *       403:
 *         description: Current email is not verified
 *       409:
 *         description: New email is already in use
 */
router.post(
  "/change-email/request",
  authenticate,
  validateRequestChangeEmail,
  validate,
  requestChangeEmailController,
);

/**
 * @swagger
 * /api/auth/change-email/verify:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Verify the new email OTP and complete the email change
 *     description: >
 *       Updates the user's email after OTP verification, clears the pending
 *       change state, revokes the stored refresh token, and requires re-login.
 *       A security alert is sent to the previous email address.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [newEmail, otp]
 *             properties:
 *               newEmail:
 *                 type: string
 *                 format: email
 *                 example: new.email@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email changed successfully; re-login required
 *       400:
 *         description: Invalid OTP, expired OTP, mismatched email, or no pending request
 *       401:
 *         description: Authentication required
 *       409:
 *         description: New email already in use or request no longer valid
 *       429:
 *         description: Maximum invalid OTP attempts exceeded
 */
router.post(
  "/change-email/verify",
  authenticate,
  validateVerifyChangeEmail,
  validate,
  verifyChangeEmailController,
);

export default router;
