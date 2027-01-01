import { Router } from "express";
import {
  completeGoogleRegistrationController,
  googleAuthenticationController,
} from "./oauth.controller.js";
import {
  completeGoogleRegistrationValidation,
  validateGoogleToken,
} from "./oauth.validation.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/oauth/google:
 *   post:
 *     tags:
 *       - OAuth
 *     summary: Authenticate with a Google ID token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [idToken]
 *             properties:
 *               idToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Google authentication succeeded or onboarding is required
 *       400:
 *         description: Google ID token is required
 */
router.post(
  "/google",
  validateGoogleToken,
  validate,
  googleAuthenticationController,
);

/**
 * @swagger
 * /api/oauth/google/complete-registration:
 *   post:
 *     tags:
 *       - OAuth
 *     summary: Complete registration for a new Google account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [tempToken, role, mobile, acceptPrivacyPolicy]
 *             properties:
 *               tempToken:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [client, lawyer]
 *               mobile:
 *                 type: string
 *                 example: "01012345678"
 *               acceptPrivacyPolicy:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Google registration completed successfully
 *       400:
 *         description: Validation failed
 */
router.post(
  "/google/complete-registration",
  completeGoogleRegistrationValidation,
  validate,
  completeGoogleRegistrationController,
);

export default router;
