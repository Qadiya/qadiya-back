
import multer from "multer";
import ApiError from "../utils/appError.js";

const storage = multer.memoryStorage();

const createFileFilter = (allowedTypes, message) => (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, message));
  }
};

const imageTypes = ["image/jpeg", "image/png", "image/jpg"];
const documentTypes = [...imageTypes, "application/pdf"];

const createUploader = (allowedTypes, message) =>
  multer({
    storage,
    fileFilter: createFileFilter(allowedTypes, message),
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: 3,
      fields: 10,
    },
  });

const upload = createUploader(
  imageTypes,
  "Only JPG and PNG images are allowed",
);

export const uploadDocuments = createUploader(
  documentTypes,
  "Only JPG, PNG, and PDF files are allowed",
);

export default upload;
