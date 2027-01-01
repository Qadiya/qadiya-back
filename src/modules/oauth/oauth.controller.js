import { successResponse } from "../../utils/ApiResponse.js";
import {
  authenticateWithGoogle,
  completeGoogleRegistration,
} from "./oauth.service.js";

export const googleAuthenticationController = async (req, res, next) => {
  try {
    const result = await authenticateWithGoogle(req.body.idToken);
    const message = result.needsOnboarding
      ? "Google account verified. Complete registration to continue"
      : "Google login successful";

    return successResponse(res, message, result, 200);
  } catch (error) {
    next(error);
  }
};

export const completeGoogleRegistrationController = async (req, res, next) => {
  try {
    const result = await completeGoogleRegistration(req.body);
    return successResponse(
      res,
      "Google registration completed successfully",
      result,
      201,
    );
  } catch (error) {
    next(error);
  }
};
