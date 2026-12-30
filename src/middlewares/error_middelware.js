import multer from "multer";
import {
  genericArabicError,
  translateErrorDetails,
  translateMessage,
} from "../utils/translate.js";

export const errorHandler = (err, req, res, _next) => {
  const isMulterError = err instanceof multer.MulterError;
  const statusCode = isMulterError
    ? 400
    : Number.isInteger(err.statusCode) &&
        err.statusCode >= 400 &&
        err.statusCode <= 599
      ? err.statusCode
      : 500;

  console.error(err);

  const language = res.locals.language || "ar";
  const message =
    err.message ||
    (language === "en" ? "Internal Server Error" : genericArabicError);

  res.status(statusCode).json({
    success: false,
    statusCode,
    message:
      language === "en"
        ? message
        : translateMessage(message, language, genericArabicError),
    errors: translateErrorDetails(err.errors || null, language),
  });
};

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
    
  };
};

export default asyncHandler;
