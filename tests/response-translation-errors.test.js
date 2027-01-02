import { describe, it, before, after, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import multer from "multer";
import { Prisma } from "@prisma/client";

// Use isolated test secrets when not already set in the environment.
process.env.AUTH_ACCESS_SECRET ||= "test-access-secret-do-not-use-in-prod";
process.env.AUTH_ACCESS_EXPIRES_IN ||= "15m";
process.env.AUTH_REFRESH_SECRET ||= "test-refresh-secret-do-not-use-in-prod";
process.env.AUTH_REFRESH_EXPIRES_IN ||= "7d";

const { default: app } = await import("../app.js");
const { default: prisma } = await import("../src/config/prisma.js");
const { default: AppError } = await import("../src/utils/appError.js");
const { generateAccessToken } = await import("../src/utils/jwt.js");
const { errorHandler } = await import("../src/middlewares/error_middelware.js");
const {
  DEFAULT_LANGUAGE,
  findMissingTranslations,
  getLanguage,
  languageMiddleware,
  messages,
  translateMessage,
} = await import("../src/utils/translate.js");

const startServer = (expressApp) =>
  new Promise((resolve) => {
    const server = expressApp.listen(0, () => {
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${server.address().port}`,
      });
    });
  });

const closeServer = (server) =>
  new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });

const makeToken = (user = {}) =>
  generateAccessToken({
    userId: user.userId || "11111111-1111-4111-8111-111111111111",
    email: user.email || "user@example.com",
    role: user.role || "CLIENT",
  });

const makePrismaKnownError = (code, meta = {}) =>
  new Prisma.PrismaClientKnownRequestError(`Prisma internal detail (${code})`, {
    code,
    clientVersion: "6.19.3",
    meta,
  });

describe("Translation catalog & language detection", () => {
  it("contains complete, non-empty Arabic and English strings for every key", () => {
    const missing = findMissingTranslations();
    assert.deepEqual(missing, []);
    assert.ok(Object.keys(messages).length > 50);
  });

  it("handles Accept-Language variants, q-weights, missing, and unsupported values", () => {
    assert.equal(getLanguage(""), DEFAULT_LANGUAGE);
    assert.equal(getLanguage(undefined), DEFAULT_LANGUAGE);
    assert.equal(getLanguage("fr-FR,de;q=0.8"), DEFAULT_LANGUAGE);
    assert.equal(getLanguage("en"), "en");
    assert.equal(getLanguage("en-US,en;q=0.9"), "en");
    assert.equal(getLanguage("ar-EG"), "ar");
    assert.equal(getLanguage("fr;q=1, en-GB;q=0.8, ar;q=0.5"), "en");
    assert.equal(getLanguage("en;q=0.4, ar-SA;q=0.9"), "ar");
    assert.equal(getLanguage("en;q=invalid, ar;q=0.5"), "ar");
    assert.equal(getLanguage("en;q=2, ar;q=0.5"), "ar");
  });

  it("interpolates parameters and preserves profile validation message distinctions", () => {
    assert.equal(
      translateMessage("route.notFound", "en", { path: "/api/nope" }),
      "Route not found: /api/nope",
    );
    assert.equal(
      translateMessage("route.notFound", "ar", { path: "/api/nope" }),
      "المسار غير موجود: /api/nope",
    );

    assert.equal(
      translateMessage("profile.emptyUpdate", "en"),
      "No profile fields provided.",
    );
    assert.equal(
      translateMessage("profile.noValidFields", "en"),
      "No valid profile fields provided.",
    );
    assert.equal(
      translateMessage("profile.unsupportedFields", "en"),
      "Unsupported profile fields.",
    );
    assert.notEqual(
      translateMessage("profile.emptyUpdate", "ar"),
      translateMessage("profile.unsupportedFields", "ar"),
    );
  });

  it("warns and falls back safely when a translation key is missing", () => {
    const warnings = [];
    const originalWarn = console.warn;
    console.warn = (...args) => warnings.push(args.join(" "));

    try {
      const translated = translateMessage(
        "does.not.exist",
        "ar",
        null,
        "common.somethingWentWrong",
      );
      assert.equal(translated, messages["common.somethingWentWrong"].ar);
      assert.ok(warnings.some((w) => w.includes("does.not.exist")));
    } finally {
      console.warn = originalWarn;
    }
  });
});

describe("API response envelope, error handling & translation integration", () => {
  let server;
  let baseUrl;
  let originalUserUpdate;
  let originalUserFindUnique;

  before(async () => {
    ({ server, baseUrl } = await startServer(app));
  });

  after(async () => {
    await closeServer(server);
  });

  beforeEach(() => {
    originalUserUpdate = prisma.user.update;
    originalUserFindUnique = prisma.user.findUnique;
  });

  afterEach(() => {
    prisma.user.update = originalUserUpdate;
    prisma.user.findUnique = originalUserFindUnique;
  });

  it("1. returns standard success responses in English and Arabic with Content-Language", async () => {
    const enRes = await fetch(`${baseUrl}/`, {
      headers: { "Accept-Language": "en-US" },
    });
    assert.equal(enRes.status, 200);
    assert.equal(enRes.headers.get("content-language"), "en");
    assert.deepEqual(await enRes.json(), {
      success: true,
      statusCode: 200,
      message: messages["common.welcome"].en,
      data: null,
    });

    const arRes = await fetch(`${baseUrl}/`, {
      headers: { "Accept-Language": "ar-EG" },
    });
    assert.equal(arRes.status, 200);
    assert.equal(arRes.headers.get("content-language"), "ar");
    assert.deepEqual(await arRes.json(), {
      success: true,
      statusCode: 200,
      message: messages["common.welcome"].ar,
      data: null,
    });
  });

  it("2. defaults to Arabic when Accept-Language is missing or unsupported", async () => {
    const missingRes = await fetch(`${baseUrl}/`);
    assert.equal(missingRes.status, 200);
    assert.equal(missingRes.headers.get("content-language"), "ar");
    const missingBody = await missingRes.json();
    assert.equal(missingBody.message, messages["common.welcome"].ar);

    const unsupportedRes = await fetch(`${baseUrl}/`, {
      headers: { "Accept-Language": "ja-JP" },
    });
    assert.equal(unsupportedRes.status, 200);
    assert.equal(unsupportedRes.headers.get("content-language"), "ar");
    const unsupportedBody = await unsupportedRes.json();
    assert.equal(unsupportedBody.message, messages["common.welcome"].ar);
  });

  it("3. handles unknown routes with translated 404 responses", async () => {
    const enRes = await fetch(`${baseUrl}/api/non-existent`, {
      headers: { "Accept-Language": "en" },
    });
    assert.equal(enRes.status, 404);
    assert.deepEqual(await enRes.json(), {
      success: false,
      statusCode: 404,
      message: "Route not found: /api/non-existent",
      errors: null,
    });

    const arRes = await fetch(`${baseUrl}/api/non-existent`, {
      headers: { "Accept-Language": "ar" },
    });
    assert.equal(arRes.status, 404);
    assert.deepEqual(await arRes.json(), {
      success: false,
      statusCode: 404,
      message: "المسار غير موجود: /api/non-existent",
      errors: null,
    });
  });

  it("4. handles malformed JSON with 400 and never leaks SyntaxError details", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body: "{ invalid json",
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.deepEqual(body, {
      success: false,
      statusCode: 400,
      message: messages["common.invalidJson"].en,
      errors: null,
    });

    const arRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": "ar",
      },
      body: "{ invalid json",
    });
    assert.equal(arRes.status, 400);
    assert.equal((await arRes.json()).message, messages["common.invalidJson"].ar);
  });

  it("5. returns translated multi-field validation errors without leaking input values", async () => {
    const sensitivePassword = "SuperSecretPassword123";
    const enRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body: JSON.stringify({
        name: "Only Two",
        email: "",
        mobile: "123",
        password: sensitivePassword,
        confirmPassword: "wrong",
        role: "admin",
        acceptPrivacyPolicy: false,
      }),
    });

    assert.equal(enRes.status, 400);
    const rawText = await enRes.text();
    assert.ok(!rawText.includes(sensitivePassword));
    const enBody = JSON.parse(rawText);
    assert.equal(enBody.success, false);
    assert.equal(enBody.statusCode, 400);
    assert.equal(enBody.message, messages["validation.failed"].en);
    assert.ok(Array.isArray(enBody.errors) && enBody.errors.length >= 5);

    const byField = Object.fromEntries(
      enBody.errors.map((err) => [err.field, err.message]),
    );
    assert.equal(byField.name, messages["auth.validation.nameMinParts"].en);
    assert.equal(byField.email, messages["auth.validation.emailRequired"].en);
    assert.equal(
      byField.mobile,
      messages["auth.validation.invalidEgyptianPhone"].en,
    );
    assert.equal(byField.role, messages["auth.validation.roleInvalid"].en);

    const arRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": "ar",
      },
      body: JSON.stringify({
        name: "واحد",
        email: "not-an-email",
      }),
    });
    assert.equal(arRes.status, 400);
    const arBody = await arRes.json();
    assert.equal(arBody.message, messages["validation.failed"].ar);
    const arByField = Object.fromEntries(
      arBody.errors.map((err) => [err.field, err.message]),
    );
    assert.equal(arByField.name, messages["auth.validation.nameMinParts"].ar);
    assert.equal(arByField.email, messages["auth.validation.invalidEmail"].ar);
  });

  it("6. returns translated 401 authentication and 403 authorization errors", async () => {
    const unauthRes = await fetch(`${baseUrl}/api/profile/me`, {
      headers: { "Accept-Language": "en" },
    });
    assert.equal(unauthRes.status, 401);
    assert.equal(
      (await unauthRes.json()).message,
      messages["auth.authenticationRequired"].en,
    );

    const badTokenRes = await fetch(`${baseUrl}/api/profile/me`, {
      headers: {
        Authorization: "Bearer invalid.jwt.token",
        "Accept-Language": "ar",
      },
    });
    assert.equal(badTokenRes.status, 401);
    assert.equal(
      (await badTokenRes.json()).message,
      messages["auth.invalidAccessToken"].ar,
    );

    const clientToken = makeToken({ role: "CLIENT" });
    const forbiddenRes = await fetch(`${baseUrl}/api/lawyer-verifications`, {
      headers: {
        Authorization: `Bearer ${clientToken}`,
        "Accept-Language": "ar",
      },
    });
    assert.equal(forbiddenRes.status, 403);
    assert.equal(
      (await forbiddenRes.json()).message,
      messages["auth.accessDenied"].ar,
    );
  });

  it("7. handles profile PATCH empty body, missing body, and unsupported fields distinctly", async () => {
    const token = makeToken();

    const emptyJsonRes = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body: JSON.stringify({}),
    });
    assert.equal(emptyJsonRes.status, 400);
    assert.equal(
      (await emptyJsonRes.json()).message,
      messages["profile.emptyUpdate"].en,
    );

    const missingBodyRes = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Accept-Language": "ar",
      },
    });
    assert.equal(missingBodyRes.status, 400);
    assert.equal(
      (await missingBodyRes.json()).message,
      messages["profile.emptyUpdate"].ar,
    );

    const unsupportedRes = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body: JSON.stringify({ userId: "other-id", name: "Rana" }),
    });
    assert.equal(unsupportedRes.status, 400);
    assert.equal(
      (await unsupportedRes.json()).message,
      messages["profile.unsupportedFields"].en,
    );

    const unsupportedArRes = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept-Language": "ar",
      },
      body: JSON.stringify({ role: "ADMIN" }),
    });
    assert.equal(unsupportedArRes.status, 400);
    assert.equal(
      (await unsupportedArRes.json()).message,
      messages["profile.unsupportedFields"].ar,
    );
  });

  it("8. handles profile PATCH success, duplicate mobile (409), and missing user (404)", async () => {
    const token = makeToken({ userId: "11111111-1111-4111-8111-111111111111" });
    const fakeProfile = {
      userId: "11111111-1111-4111-8111-111111111111",
      name: "Rana Ahmed",
      email: "rana@example.com",
      mobile: "01012345678",
      image: null,
      location: null,
      role: "CLIENT",
      isEmailVerified: true,
      createdAt: "2027-01-01T00:00:00.000Z",
    };

    prisma.user.update = async () => fakeProfile;
    const okRes = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept-Language": "ar",
      },
      body: JSON.stringify({ name: "Rana Ahmed" }),
    });
    assert.equal(okRes.status, 200);
    assert.deepEqual(await okRes.json(), {
      success: true,
      statusCode: 200,
      message: messages["profile.updated"].ar,
      data: fakeProfile,
    });

    // MySQL Prisma P2002 string target
    prisma.user.update = async () => {
      throw makePrismaKnownError("P2002", { target: "User_mobile_key" });
    };
    const conflictRes = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body: JSON.stringify({ mobile: "01099999999" }),
    });
    assert.equal(conflictRes.status, 409);
    assert.deepEqual(await conflictRes.json(), {
      success: false,
      statusCode: 409,
      message: messages["profile.mobileInUse"].en,
      errors: null,
    });

    const conflictArRes = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept-Language": "ar",
      },
      body: JSON.stringify({ mobile: "01099999999" }),
    });
    assert.equal(conflictArRes.status, 409);
    assert.equal(
      (await conflictArRes.json()).message,
      messages["profile.mobileInUse"].ar,
    );

    // P2025 missing user
    prisma.user.update = async () => {
      throw makePrismaKnownError("P2025");
    };
    const notFoundRes = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body: JSON.stringify({ name: "Ghost" }),
    });
    assert.equal(notFoundRes.status, 404);
    assert.deepEqual(await notFoundRes.json(), {
      success: false,
      statusCode: 404,
      message: messages["profile.notFound"].en,
      errors: null,
    });
  });

  it("9. handles known Prisma errors, Multer errors, and unexpected errors safely without leaking internals", async () => {
    const testApp = express();
    testApp.use(languageMiddleware);

    testApp.get("/prisma-p2002", () => {
      throw makePrismaKnownError("P2002", { target: "User_email_key" });
    });
    testApp.get("/prisma-p2025", () => {
      throw makePrismaKnownError("P2025");
    });
    testApp.get("/prisma-unknown", () => {
      throw makePrismaKnownError("P2021");
    });
    testApp.get("/multer-limit", () => {
      throw new multer.MulterError("LIMIT_FILE_SIZE");
    });
    testApp.get("/non-operational", () => {
      throw new AppError(500, "common.internalServerError", null, {
        isOperational: false,
        cause: new Error("AUTH_ACCESS_SECRET is not configured"),
      });
    });
    testApp.get("/unexpected", () => {
      throw new Error("SELECT password FROM User WHERE secret_token='abc'");
    });
    testApp.use(errorHandler);

    const { server: s, baseUrl: url } = await startServer(testApp);
    try {
      const p2002 = await fetch(`${url}/prisma-p2002`, {
        headers: { "Accept-Language": "en" },
      });
      assert.equal(p2002.status, 409);
      assert.equal(
        (await p2002.json()).message,
        messages["db.uniqueConflict"].en,
      );

      const p2025 = await fetch(`${url}/prisma-p2025`, {
        headers: { "Accept-Language": "ar" },
      });
      assert.equal(p2025.status, 404);
      assert.equal(
        (await p2025.json()).message,
        messages["db.recordNotFound"].ar,
      );

      const pUnknown = await fetch(`${url}/prisma-unknown`, {
        headers: { "Accept-Language": "en" },
      });
      assert.equal(pUnknown.status, 500);
      assert.equal(
        (await pUnknown.json()).message,
        messages["common.internalServerError"].en,
      );

      const multerRes = await fetch(`${url}/multer-limit`, {
        headers: { "Accept-Language": "ar" },
      });
      assert.equal(multerRes.status, 400);
      assert.equal(
        (await multerRes.json()).message,
        messages["upload.fileTooLarge"].ar,
      );

      const nonOpRes = await fetch(`${url}/non-operational`, {
        headers: { "Accept-Language": "en" },
      });
      const nonOpText = await nonOpRes.text();
      assert.equal(nonOpRes.status, 500);
      assert.ok(!nonOpText.includes("AUTH_ACCESS_SECRET"));
      assert.equal(
        JSON.parse(nonOpText).message,
        messages["common.internalServerError"].en,
      );

      const unexpectedRes = await fetch(`${url}/unexpected`, {
        headers: { "Accept-Language": "en" },
      });
      const unexpectedText = await unexpectedRes.text();
      assert.equal(unexpectedRes.status, 500);
      assert.ok(!unexpectedText.includes("SELECT password"));
      assert.ok(!unexpectedText.includes("stack"));
      assert.equal(
        JSON.parse(unexpectedText).message,
        messages["common.internalServerError"].en,
      );
    } finally {
      await closeServer(s);
    }
  });
});
