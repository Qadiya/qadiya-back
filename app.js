import express from "express";
import cors from "cors";
import { logger } from "./src/config/logger.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import notFound from "./src/middlewares/notFound.js";
import { errorHandler } from "./src/middlewares/error_middelware.js";
import authRoutes from "./src/modules/auth/auth.routes.js";
import profileRoutes from "./src/modules/profile/profile.routes.js";
import lawyerVerificationRoutes from "./src/modules/lawyerVerification/lawyerVerification.routes.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./src/config/swagger.js";
import { languageMiddleware } from "./src/utils/translate.js";
import { successResponse } from "./src/utils/ApiResponse.js";
const app = express();

app.use(languageMiddleware);

// Security Middlewares
app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);
app.use(cors());

// Global Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

// Logger Middleware
app.use(logger);

// api Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/lawyer-verifications", lawyerVerificationRoutes);

// swagger
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  }),
);
app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

app.get("/", (req, res) => {
  return successResponse(res, "common.welcome", null, 200);
});

// Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
