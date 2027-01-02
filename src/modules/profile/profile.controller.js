import {
  getMyProfileService,
  updateMyProfileService,
} from "./profile.service.js";
import { successResponse } from "../../utils/ApiResponse.js";

export const getMyProfileController = async (req, res, next) => {
  try {
    const profile = await getMyProfileService(req.user.userId);

    return successResponse(res, "profile.retrieved", profile, 200);
  } catch (error) {
    next(error);
  }
};

export const updateMyProfileController = async (req, res, next) => {
  try {
    const profile = await updateMyProfileService(req.user.userId, req.body);

    return successResponse(res, "profile.updated", profile, 200);
  } catch (error) {
    next(error);
  }
};
