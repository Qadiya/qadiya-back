import AppError from "../utils/appError.js";

const notFound = (req, res, next) => {
  next(
    new AppError(404, "route.notFound", null, {
      params: { path: req.originalUrl },
    }),
  );
};

export default notFound;
