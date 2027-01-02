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
      ? "verification.resubmitted"
      : "verification.submitted";

    return successResponse(res, message, result.verification, statusCode);
  } catch (error) {
    next(error);
  }
};

export const getMyVerificationStatusController = async (req, res, next) => {
  try {
    const result = await getMyVerificationStatusService(req.user.userId);
    return successResponse(res, "verification.statusRetrieved", result, 200);
  } catch (error) {
    next(error);
  }
};

export const listLawyerVerificationsController = async (req, res, next) => {
  try {
    const result = await listLawyerVerificationsService(req.query);
    return successResponse(res, "verification.listRetrieved", result, 200);
  } catch (error) {
    next(error);
  }
};

export const getLawyerVerificationByIdController = async (req, res, next) => {
  try {
    const result = await getLawyerVerificationByIdService(
      req.params.verificationId,
    );
    return successResponse(res, "verification.retrieved", result, 200);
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
    return successResponse(res, "verification.reviewed", result, 200);
  } catch (error) {
    next(error);
  }
};
