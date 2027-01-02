import multer from "multer";
import { Prisma } from "@prisma/client";
import AppError from "../utils/appError.js";
import { errorResponse } from "../utils/ApiResponse.js";
import {
  DEFAULT_LANGUAGE,
  translateValidationErrors,
} from "../utils/translate.js";

const MULTER_ERROR_KEYS = {
  LIMIT_FILE_SIZE: "upload.fileTooLarge",
  LIMIT_FILE_COUNT: "upload.tooManyFiles",
  LIMIT_FIELD_COUNT: "upload.tooManyFields",
  LIMIT_FIELD_KEY: "upload.fieldKeyTooLong",
  LIMIT_FIELD_VALUE: "upload.fieldValueTooLong",
  LIMIT_PART_COUNT: "upload.tooManyParts",
  LIMIT_UNEXPECTED_FILE: "upload.unexpectedField",
};

const PRISMA_ERROR_MAP = {
  P2000: { statusCode: 400, messageKey: "db.valueTooLong" },
  P2002: { statusCode: 409, messageKey: "db.uniqueConflict" },
  P2003: { statusCode: 400, messageKey: "db.invalidReference" },
  P2023: { statusCode: 400, messageKey: "db.invalidId" },
  P2025: { statusCode: 404, messageKey: "db.recordNotFound" },
};

const isMalformedJsonError = (err) =>
  err instanceof SyntaxError &&
  (err.type === "entity.parse.failed" ||
    (err.status === 400 && Object.hasOwn(err, "body")));

const classifyError = (err) => {
  if (isMalformedJsonError(err)) {
    return {
      statusCode: 400,
      messageKey: "common.invalidJson",
      params: null,
      errors: null,
      isOperational: true,
    };
  }

  if (err instanceof multer.MulterError) {
    return {
      statusCode: 400,
      messageKey: MULTER_ERROR_KEYS[err.code] || "upload.failed",
      params: null,
      errors: null,
      isOperational: true,
    };
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const mapped = PRISMA_ERROR_MAP[err.code];
    if (mapped) {
      return {
        statusCode: mapped.statusCode,
        messageKey: mapped.messageKey,
        params: null,
        errors: null,
        isOperational: true,
      };
    }

    return {
      statusCode: 500,
      messageKey: "common.internalServerError",
      params: null,
      errors: null,
      isOperational: false,
    };
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return {
      statusCode: 500,
      messageKey: "common.internalServerError",
      params: null,
      errors: null,
      isOperational: false,
    };
  }

  if (err instanceof AppError && err.isOperational) {
    const statusCode =
      Number.isInteger(err.statusCode) &&
      err.statusCode >= 400 &&
      err.statusCode <= 599
        ? err.statusCode
        : 500;

    return {
      statusCode,
      messageKey: err.message || "common.somethingWentWrong",
      params: err.params || null,
      errors: err.errors || null,
      isOperational: true,
    };
  }

  return {
    statusCode: 500,
    messageKey: "common.internalServerError",
    params: null,
    errors: null,
    isOperational: false,
  };
};

const logError = (err, req, classified) => {
  const base = {
    method: req.method,
    path: req.originalUrl,
    statusCode: classified.statusCode,
  };

  if (!classified.isOperational || classified.statusCode >= 500) {
    console.error("[ERROR]", {
      ...base,
      name: err?.name,
      code: err?.code,
      message: err?.message,
      cause: err?.cause instanceof Error ? err.cause.message : err?.cause,
      stack: err?.stack,
    });
    return;
  }

  console.warn("[APP_ERROR]", {
    ...base,
    messageKey: classified.messageKey,
  });
};

export const errorHandler = (err, req, res, _next) => {
  const classified = classifyError(err);
  const language = res.locals?.language || DEFAULT_LANGUAGE;

  logError(err, req, classified);

  const translatedErrors = translateValidationErrors(
    classified.errors,
    language,
  );

  return errorResponse(
    res,
    classified.messageKey,
    translatedErrors,
    classified.statusCode,
    classified.params,
  );
};

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default asyncHandler;
