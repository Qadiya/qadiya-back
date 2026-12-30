import { successResponse } from "../../utils/ApiResponse.js";
import {
  submitLawyerVerificationService,
  getMyVerificationStatusService,
  listLawyerVerificationsService,
  getLawyerVerificationByIdService,
  reviewLawyerVerificationService,
} from "./lawyerVerification.service.js";

export const submitLawyerVerificationController = async (req, res, next) => {
  try {
    const result = await submitLawyerVerificationService(
      req.user.userId,
      req.files,
      req.body,
    );

    const statusCode = result.isResubmission ? 200 : 201;
    const message = result.isResubmission
      ? "Lawyer verification request resubmitted successfully"
      : "Lawyer verification request submitted successfully";

    return successResponse(res, message, result.verification, statusCode);
  } catch (error) {
    next(error);
  }
};

export const getMyVerificationStatusController = async (req, res, next) => {
  try {
    const result = await getMyVerificationStatusService(req.user.userId);
    return successResponse(
      res,
      "Lawyer verification status retrieved successfully",
      result,
      200,
    );
  } catch (error) {
    next(error);
  }
};

export const listLawyerVerificationsController = async (req, res, next) => {
  try {
    const result = await listLawyerVerificationsService(req.query);
    return successResponse(
      res,
      "Lawyer verification requests retrieved successfully",
      result,
      200,
    );
  } catch (error) {
    next(error);
  }
};

export const getLawyerVerificationByIdController = async (req, res, next) => {
  try {
    const result = await getLawyerVerificationByIdService(
      req.params.verificationId,
    );
    return successResponse(
      res,
      "Lawyer verification request retrieved successfully",
      result,
      200,
    );
  } catch (error) {
    next(error);
  }
};

export const reviewLawyerVerificationController = async (req, res, next) => {
  try {
    const result = await reviewLawyerVerificationService(
      req.user.userId,
      req.params.verificationId,
      req.body,
    );
    return successResponse(
      res,
      "Lawyer verification request reviewed successfully",
      result,
      200,
    );
  } catch (error) {
    next(error);
  }
};
