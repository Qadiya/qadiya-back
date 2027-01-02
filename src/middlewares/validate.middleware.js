import { validationResult } from "express-validator";
import ApiError from "../utils/appError.js";

const formatValidationError = (error) => {
  const field = error.path || error.param || error.type || "request";
  const rawMessage =
    typeof error.msg === "string" && error.msg.trim().length > 0
      ? error.msg
      : "validation.invalidValue";

  // Map express-validator's built-in default message to our catalog key.
  const message =
    rawMessage === "Invalid value" ? "validation.invalidValue" : rawMessage;

  return { field, message };
};

export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(formatValidationError);
    return next(new ApiError(400, "validation.failed", formattedErrors));
  }

  next();
};
