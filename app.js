import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import notFound from "./src/middlewares/notFound.js";
import { errorHandler } from "./src/middlewares/error_middelware.js";

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors());

// Global Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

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
