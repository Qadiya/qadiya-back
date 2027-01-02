import AppError from "../utils/appError.js";

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "auth.accessDenied", null));
    }

    next();
  };
};
