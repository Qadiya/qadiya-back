import { Router } from "express";
import {
  submitLawyerVerificationController,
  getMyVerificationStatusController,
  listLawyerVerificationsController,
  getLawyerVerificationByIdController,
  reviewLawyerVerificationController,
} from "./lawyerVerification.controller.js";
import {
  validateSubmitVerification,
  validateListVerifications,
  validateVerificationId,
  validateReviewVerification,
} from "./lawyerVerification.validation.js";
import { authenticate } from "../../middlewares/authenticate.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { uploadDocuments } from "../../middlewares/upload.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/lawyer-verification:
 *   post:
 *     summary: Submit or resubmit a lawyer verification request
 *     description: >
 *       Submit a lawyer verification request. Each document accepts JPG, PNG,
 *       or PDF up to 5 MB. The specializations field must be a JSON array
 *       encoded as a string in multipart/form-data.
 *     tags:
 *       - Lawyer Verification
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - lawyerCard
 *               - identityProof
 *               - professionalImage
 *               - specializations
 *             properties:
 *               lawyerCard:
 *                 type: string
 *                 format: binary
 *                 description: Lawyer card document (JPG, PNG, or PDF)
 *               identityProof:
 *                 type: string
 *                 format: binary
 *                 description: Identity proof document (JPG, PNG, or PDF)
 *               professionalImage:
 *                 type: string
 *                 format: binary
 *                 description: Professional image (JPG, PNG, or PDF)
 *               yearsOfExperience:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 80
 *               specializations:
 *                 type: string
 *                 example: '["Criminal Law","Family Law"]'
 *                 description: JSON-encoded array of specializations
 *     responses:
 *       201:
 *         description: Verification request submitted successfully
 *       200:
 *         description: Verification request resubmitted successfully
 *       400:
 *         description: Invalid request data or missing documents
 *       401:
 *         description: Authentication required
 *       409:
 *         description: A verification request is already pending or the lawyer is already verified
 */
router.post(
  "/",
  authenticate,
  authorize("LAWYER"),
  uploadDocuments.fields([
    { name: "lawyerCard", maxCount: 1 },
    { name: "identityProof", maxCount: 1 },
    { name: "professionalImage", maxCount: 1 },
  ]),
  validateSubmitVerification,
  validate,
  submitLawyerVerificationController,
);

/**
 * @swagger
 * /api/lawyer-verifications/me:
 *   get:
 *     tags:
 *       - Lawyer Verification
 *     summary: Get the authenticated lawyer's verification status
 *     description: Returns `hasSubmitted=false` and `verification=null` if the lawyer has never submitted a request (no dummy PENDING record is created on signup).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/AcceptLanguage"
 *     responses:
 *       200:
 *         description: Lawyer verification status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/LawyerVerificationStatusResponse"
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied (requires LAWYER role)
 */
router.get(
  "/me",
  authenticate,
  authorize("LAWYER"),
  getMyVerificationStatusController,
);

/**
 * @swagger
 * /api/lawyer-verifications:
 *   get:
 *     tags:
 *       - Lawyer Verification
 *     summary: List lawyer verification requests (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/AcceptLanguage"
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *     responses:
 *       200:
 *         description: Lawyer verification requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/LawyerVerificationListResponse"
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied (requires ADMIN role)
 */
router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  validateListVerifications,
  validate,
  listLawyerVerificationsController,
);

/**
 * @swagger
 * /api/lawyer-verifications/{verificationId}:
 *   get:
 *     tags:
 *       - Lawyer Verification
 *     summary: Get a single lawyer verification request (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/AcceptLanguage"
 *       - in: path
 *         name: verificationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lawyer verification request retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/LawyerVerificationItemResponse"
 *       400:
 *         description: Invalid verification ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied (requires ADMIN role)
 *       404:
 *         description: Lawyer verification request not found
 */
router.get(
  "/:verificationId",
  authenticate,
  authorize("ADMIN"),
  validateVerificationId,
  validate,
  getLawyerVerificationByIdController,
);

/**
 * @swagger
 * /api/lawyer-verifications/{verificationId}/review:
 *   patch:
 *     tags:
 *       - Lawyer Verification
 *     summary: Approve or reject a pending lawyer verification request (Admin only)
 *     description: Both `rejectionReason` and `correctionNote` are optional.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/AcceptLanguage"
 *       - in: path
 *         name: verificationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [APPROVED, REJECTED]
 *               rejectionReason:
 *                 type: string
 *                 nullable: true
 *                 description: Optional reason for rejection
 *               correctionNote:
 *                 type: string
 *                 nullable: true
 *                 description: Optional note requesting corrections before resubmission
 *             example:
 *               status: REJECTED
 *               rejectionReason: Card image is blurry and unreadable
 *               correctionNote: Please upload a clearer photo of the front side of your card
 *           examples:
 *             approve:
 *               summary: Approve (no notes needed)
 *               value:
 *                 status: APPROVED
 *             rejectWithReason:
 *               summary: Reject with reason
 *               value:
 *                 status: REJECTED
 *                 rejectionReason: Card image is blurry and unreadable
 *             rejectWithCorrectionNote:
 *               summary: Reject with correction note
 *               value:
 *                 status: REJECTED
 *                 correctionNote: Please upload a clearer photo of the front side of your card
 *             rejectWithoutNotes:
 *               summary: Reject without optional notes
 *               value:
 *                 status: REJECTED
 *     responses:
 *       200:
 *         description: Lawyer verification request reviewed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/LawyerVerificationItemResponse"
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiErrorResponse"
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied (requires ADMIN role)
 *       404:
 *         description: Lawyer verification request not found
 *       409:
 *         description: Only pending verification requests can be reviewed
 */
router.patch(
  "/:verificationId/review",
  authenticate,
  authorize("ADMIN"),
  validateReviewVerification,
  validate,
  reviewLawyerVerificationController,
);

export default router;
