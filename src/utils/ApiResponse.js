import { DEFAULT_LANGUAGE, translateMessage } from "./translate.js";

const getTranslator = (res) => {
  if (typeof res.locals?.translate === "function") {
    return res.locals.translate;
  }

  const language = res.locals?.language || DEFAULT_LANGUAGE;
  return (key, params = null, fallbackKey = null) =>
    translateMessage(key, language, params, fallbackKey);
};

export const successResponse = (
  res,
  message = "common.success",
  data = null,
  statusCode = 200,
  params = null,
) => {
  const translate = getTranslator(res);

  return res.status(statusCode).json({
    success: true,
    statusCode,
    message: translate(message, params, "common.success"),
    data,
  });
};

export const errorResponse = (
  res,
  message = "common.somethingWentWrong",
  errors = null,
  statusCode = 500,
  params = null,
  alreadyTranslated = false,
) => {
  const translate = getTranslator(res);

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message: alreadyTranslated
      ? message
      : translate(message, params, "common.somethingWentWrong"),
    errors: errors ?? null,
  });
};
