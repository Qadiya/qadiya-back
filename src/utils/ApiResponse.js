export const successResponse = (
  res,
  message = "Success",
  data = null,
  statusCode = 200,
) => {
  const translate = res.locals.translate || ((value) => value);

  return res.status(statusCode).json({
    success: true,
    statusCode,
    message: translate(message),
    data,
  });
};

export const errorResponse = (
  res,
  message = "Something went wrong",
  errors = null,
  statusCode = 500,
) => {
  const translate = res.locals.translate || ((value) => value);

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message: translate(message),
    errors,
  });
};
