import swaggerJsdoc from "swagger-jsdoc";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
path.dirname(__filename);

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Qadiya API",
      version: "1.0.0",
      description: "API Documentation for Qadiya Legal Platform",
    },

    servers: [
      {
        url: "http://localhost:3000",
        description: "Local Development Server",
      },
      {
        url: "https://qadiya-qadiya-back-v5os.vercel.app",
        description: "Production Server",
      },
    ],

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

  apis: [path.join(process.cwd(), "src/**/*.js")],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
