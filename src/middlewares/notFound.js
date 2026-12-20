import AppError from "../utils/appError.js";

const notFound = (req, res, next) => {
  next(new AppError(404, `Route not found: ${req.originalUrl}`, null));
};

export default notFound;
