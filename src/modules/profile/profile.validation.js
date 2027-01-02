import { body } from "express-validator";

export const validateUpdateProfile = [
  body("name")
    .optional()
    .isString()
    .withMessage("profile.validation.nameString")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("profile.validation.nameEmpty")
    .bail()
    .isLength({ max: 100 })
    .withMessage("profile.validation.nameMax"),

  body("mobile")
    .optional()
    .isString()
    .withMessage("profile.validation.mobileString")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("profile.validation.mobileEmpty")
    .bail()
    .isLength({ max: 20 })
    .withMessage("profile.validation.mobileMax"),

  body("image")
    .optional({ nullable: true })
    .isString()
    .withMessage("profile.validation.imageString")
    .bail()
    .isLength({ max: 2048 })
    .withMessage("profile.validation.imageMax"),

  body("location")
    .optional({ nullable: true })
    .isString()
    .withMessage("profile.validation.locationString")
    .bail()
    .trim()
    .isLength({ max: 255 })
    .withMessage("profile.validation.locationMax"),
];
