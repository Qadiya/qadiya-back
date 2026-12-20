import express from "express";
import cors from "cors";
import { logger } from "./src/config/logger.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import notFound from "./src/middlewares/notFound.js";
import { errorHandler } from "./src/middlewares/error_middelware.js";
import authRoutes from "./src/modules/auth/auth.routes.js";
const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors());

// Global Middlewares
app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

// Logger Middleware
app.use(logger);

app.use("/api/auth", authRoutes);

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Qadiya API",
    health: "/health",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Qadiya API is healthy",
  });
});

// Error Handling

app.use(notFound);
app.use(errorHandler);

export default app;
