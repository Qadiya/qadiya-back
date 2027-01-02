
import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

import {
  getMyProfileController,
  updateMyProfileController,
} from "./profile.controller.js";

import { validateUpdateProfile } from "./profile.validation.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: Current user's profile management
 */

/**
 * @swagger
 * /api/profile/me:
 *   get:
 *     summary: Get the current user's profile
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Profile retrieved successfully.
 *                 data:
 *                   $ref: '#/components/schemas/UserProfile'
 *       401:
 *         description: Authentication required or token invalid
 *       404:
 *         description: User not found
 */
router.get("/me", authenticate, getMyProfileController);

/**
 * @swagger
 * /api/profile/me:
 *   patch:
 *     summary: Update the current user's basic profile
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 100
 *                 example: Ahmed Mohamed
 *               mobile:
 *                 type: string
 *                 maxLength: 20
 *                 example: "01012345678"
 *               image:
 *                 type: string
 *                 nullable: true
 *                 example: https://example.com/profile.jpg
 *               location:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 255
 *                 example: Qena, Egypt
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Invalid input or unsupported fields
 *       401:
 *         description: Authentication required or token invalid
 *       409:
 *         description: Mobile number already in use
 */
router.patch(
  "/me",
  authenticate,
  validateUpdateProfile,
  validate,
  updateMyProfileController,
);

export default router;
