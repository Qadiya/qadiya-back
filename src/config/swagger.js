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

    tags: [
      {
        name: "Auth",
        description: "Authentication and account recovery endpoints",
      },
      {
        name: "Lawyer Verification",
        description:
          "Lawyer card submission, status check, and admin review endpoints",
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
      parameters: {
        AcceptLanguage: {
          in: "header",
          name: "Accept-Language",
          required: false,
          schema: {
            type: "string",
            enum: ["ar", "en"],
            default: "en",
          },
          description: "Response message language (defaults to ar if omitted)",
        },
      },
      schemas: {
        UserProfile: {
          type: "object",
          properties: {
            userId: { type: "string", format: "uuid" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            mobile: { type: "string" },
            image: { type: "string", nullable: true },
            location: { type: "string", nullable: true },
            role: {
              type: "string",
              enum: ["ADMIN", "LAWYER", "CLIENT"],
            },
            isEmailVerified: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        LawyerVerificationRecord: {
          type: "object",
          properties: {
            verificationId: { type: "string", format: "uuid" },
            lawyerId: { type: "string", format: "uuid" },
            adminId: { type: "string", format: "uuid", nullable: true },
            status: {
              type: "string",
              enum: ["PENDING", "APPROVED", "REJECTED"],
              example: "PENDING",
            },
            submittedAt: { type: "string", format: "date-time" },
            reviewedAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            correctionNote: { type: "string", nullable: true },
            rejectionReason: { type: "string", nullable: true },
            lawyerCard: {
              type: "string",
              nullable: true,
              example:
                "https://res.cloudinary.com/demo/image/upload/lawyerCard_images/card.jpg",
            },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        LawyerVerificationItemResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            statusCode: { type: "integer", example: 200 },
            message: {
              type: "string",
              example: "Lawyer verification request retrieved successfully",
            },
            data: {
              $ref: "#/components/schemas/LawyerVerificationRecord",
            },
          },
        },
        LawyerVerificationStatusResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            statusCode: { type: "integer", example: 200 },
            message: {
              type: "string",
              example: "Lawyer verification status retrieved successfully",
            },
            data: {
              type: "object",
              properties: {
                hasSubmitted: { type: "boolean", example: false },
                canPost: { type: "boolean", example: false },
                verification: {
                  allOf: [
                    { $ref: "#/components/schemas/LawyerVerificationRecord" },
                  ],
                  nullable: true,
                },
              },
            },
          },
        },
        LawyerVerificationListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            statusCode: { type: "integer", example: 200 },
            message: {
              type: "string",
              example: "Lawyer verification requests retrieved successfully",
            },
            data: {
              type: "object",
              properties: {
                items: {
                  type: "array",
                  items: {
                    $ref: "#/components/schemas/LawyerVerificationRecord",
                  },
                },
                pagination: {
                  type: "object",
                  properties: {
                    total: { type: "integer", example: 1 },
                    page: { type: "integer", example: 1 },
                    limit: { type: "integer", example: 10 },
                    totalPages: { type: "integer", example: 1 },
                  },
                },
              },
            },
          },
        },
        ApiErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            statusCode: { type: "integer", example: 400 },
            message: { type: "string", example: "Validation failed" },
            errors: { nullable: true, example: null },
          },
        },
      },
    },
  },

  apis: [apiFiles],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
