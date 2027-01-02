export default class AppError extends Error {
  constructor(statusCode, message, errors = null, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
    this.success = false;
    this.params = options.params || null;
    this.isOperational =
      typeof options.isOperational === "boolean" ? options.isOperational : true;

    Error.captureStackTrace(this, this.constructor);
  }
}
