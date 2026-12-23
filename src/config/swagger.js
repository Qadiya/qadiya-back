import swaggerJsdoc from "swagger-jsdoc";
import path from "path";
import { fileURLToPath } from "url";

const configDirectory = path.dirname(fileURLToPath(import.meta.url));
const apiFiles = path
  .resolve(configDirectory, "../**/*.js")
  .split(path.sep)
  .join("/");

const localUrl = `http://localhost:${process.env.PORT || 3000}`;
const productionUrl = "https://qadiya-back.vercel.app";
const isProduction =
  process.env.VERCEL === "1" ||
  Boolean(process.env.VERCEL_URL) ||
  process.env.NODE_ENV === "production";

const normalizeUrl = (url) => url.replace(/\/+$/, "");
const servers = isProduction
  ? [
      {
        url: normalizeUrl(productionUrl || localUrl),
        description: "API Server",
      },
    ]
  : [
      {
        url: normalizeUrl(localUrl),
        description: "Local Development Server",
      },
      ...(productionUrl &&
      normalizeUrl(productionUrl) !== normalizeUrl(localUrl)
        ? [
            {
              url: normalizeUrl(productionUrl),
              description: "Production Server",
            },
          ]
        : []),
    ];

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Qadiya API",
      version: "1.0.0",
      description: "API Documentation for Qadiya Legal Platform",
    },

    servers,

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },

  apis: [apiFiles],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
