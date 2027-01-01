import express from "express";
import cors from "cors";
import { logger } from "./src/config/logger.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import notFound from "./src/middlewares/notFound.js";
import { errorHandler } from "./src/middlewares/error_middelware.js";
import authRoutes from "./src/modules/auth/auth.routes.js";
import lawyerVerificationRoutes from "./src/modules/lawyerVerification/lawyerVerification.routes.js";
import oauthRoutes from "./src/modules/oauth/oauth.routes.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./src/config/swagger.js";
import { languageMiddleware } from "./src/utils/translate.js";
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
app.use("/api/lawyer-verifications", lawyerVerificationRoutes);
app.use("/api/oauth", oauthRoutes);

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
  res.status(200).json({
    success: true,
    message: res.locals.translate("Welcome to the Qadiya API"),
  });
});

// Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
