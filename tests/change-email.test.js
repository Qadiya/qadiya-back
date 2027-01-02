import { describe, it, before, after, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";

process.env.AUTH_ACCESS_SECRET ||= "test-access-secret-do-not-use-in-prod";
process.env.AUTH_ACCESS_EXPIRES_IN ||= "15m";
process.env.AUTH_REFRESH_SECRET ||= "test-refresh-secret-do-not-use-in-prod";
process.env.AUTH_REFRESH_EXPIRES_IN ||= "7d";

const { default: app } = await import("../app.js");
const { default: prisma } = await import("../src/config/prisma.js");
const { default: transporter } = await import("../src/utils/email.js");
const { generateAccessToken } = await import("../src/utils/jwt.js");
const { hashOTP, verifyOTP } = await import("../src/utils/otp.js");
const { messages } = await import("../src/utils/translate.js");
const { OTP } = await import("../src/constants/constants.js");
const { emailChangedNotificationTemplate } = await import(
  "../src/views/email_template.js"
);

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
    email: user.email || "old@example.com",
    role: user.role || "CLIENT",
  });

const matchesWhere = (record, where = {}) => {
  for (const [key, cond] of Object.entries(where)) {
    if (key === "NOT") {
      if (matchesWhere(record, cond)) return false;
      continue;
    }
    const val = record[key];
    if (cond && typeof cond === "object" && !(cond instanceof Date)) {
      if ("gt" in cond && !(val instanceof Date && val > cond.gt)) return false;
      if ("lt" in cond && !(typeof val === "number" && val < cond.lt))
        return false;
      if ("not" in cond && val === cond.not) return false;
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
};

describe("Change Email Feature", () => {
  let server;
  let baseUrl;
  let users;
  let sentEmails;
  let currentPasswordHash;
  let originals;
  let failSendMail;
  let forceUniqueViolationOnVerify;

  const userId = "11111111-1111-4111-8111-111111111111";
  const otherUserId = "22222222-2222-4222-8222-222222222222";
  const plainPassword = "Password1!";

  before(async () => {
    currentPasswordHash = await bcrypt.hash(plainPassword, 4);
    ({ server, baseUrl } = await startServer(app));
  });

  after(async () => {
    await closeServer(server);
  });

  beforeEach(() => {
    sentEmails = [];
    failSendMail = null;
    forceUniqueViolationOnVerify = false;

    users = [
      {
        userId,
        name: "Rana Ahmed",
        email: "old@example.com",
        password: currentPasswordHash,
        role: "CLIENT",
        isEmailVerified: true,
        otp: "reg-otp-hash",
        otpExpiresAt: new Date(Date.now() + 600_000),
        resetPasswordOtp: "reset-otp-hash",
        resetPasswordOtpExpiresAt: new Date(Date.now() + 600_000),
        pendingEmail: null,
        pendingEmailOtp: null,
        pendingEmailOtpExpiresAt: null,
        pendingEmailOtpAttempts: 0,
        refreshToken: "existing-refresh-token",
      },
      {
        userId: otherUserId,
        name: "Other User",
        email: "taken@example.com",
        password: currentPasswordHash,
        role: "CLIENT",
        isEmailVerified: true,
        otp: null,
        otpExpiresAt: null,
        resetPasswordOtp: null,
        resetPasswordOtpExpiresAt: null,
        pendingEmail: null,
        pendingEmailOtp: null,
        pendingEmailOtpExpiresAt: null,
        pendingEmailOtpAttempts: 0,
        refreshToken: "other-refresh-token",
      },
    ];

    originals = {
      findUnique: prisma.user.findUnique,
      findFirst: prisma.user.findFirst,
      update: prisma.user.update,
      updateMany: prisma.user.updateMany,
      transaction: prisma.$transaction,
      sendMail: transporter.sendMail,
    };

    const pickUser = (record, select) => {
      if (!record) return null;
      if (!select) return { ...record };
      return Object.fromEntries(
        Object.keys(select)
          .filter((k) => select[k])
          .map((k) => [k, record[k]]),
      );
    };

    const applyUpdate = (record, data) => {
      for (const [key, val] of Object.entries(data)) {
        if (val && typeof val === "object" && "increment" in val) {
          record[key] = (record[key] || 0) + val.increment;
        } else {
          record[key] = val;
        }
      }
    };

    prisma.user.findUnique = async ({ where, select }) => {
      const found = users.find((u) => matchesWhere(u, where));
      return pickUser(found, select);
    };

    prisma.user.findFirst = async ({ where, select }) => {
      const found = users.find((u) => matchesWhere(u, where));
      return pickUser(found, select);
    };

    prisma.user.update = async ({ where, data, select }) => {
      const found = users.find((u) => matchesWhere(u, where));
      if (!found) {
        throw new Prisma.PrismaClientKnownRequestError("Not found", {
          code: "P2025",
          clientVersion: "6.19.3",
        });
      }
      applyUpdate(found, data);
      return pickUser(found, select);
    };

    prisma.user.updateMany = async ({ where, data }) => {
      if (forceUniqueViolationOnVerify && data.email) {
        throw new Prisma.PrismaClientKnownRequestError("Unique violation", {
          code: "P2002",
          clientVersion: "6.19.3",
          meta: { target: "User_email_key" },
        });
      }

      let count = 0;
      for (const u of users) {
        if (matchesWhere(u, where)) {
          applyUpdate(u, data);
          count += 1;
        }
      }
      return { count };
    };

    prisma.$transaction = async (fn) => fn(prisma);

    transporter.sendMail = async (mailOptions) => {
      if (failSendMail && failSendMail(mailOptions)) {
        throw new Error("SMTP connection refused");
      }
      sentEmails.push(mailOptions);
      return { messageId: "test-message-id" };
    };
  });

  afterEach(() => {
    prisma.user.findUnique = originals.findUnique;
    prisma.user.findFirst = originals.findFirst;
    prisma.user.update = originals.update;
    prisma.user.updateMany = originals.updateMany;
    prisma.$transaction = originals.transaction;
    transporter.sendMail = originals.sendMail;
  });

  const postJson = (path, body, { token = makeToken(), lang = "en" } = {}) =>
    fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": lang,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

  const extractOtpFromHtml = (html) => {
    const match = html.match(/>\s*(\d{6})\s*</);
    return match?.[1] || null;
  };

  it("rejects unauthenticated requests on both endpoints (401)", async () => {
    const r1 = await postJson(
      "/api/auth/change-email/request",
      { newEmail: "new@example.com", currentPassword: plainPassword },
      { token: null },
    );
    assert.equal(r1.status, 401);

    const r2 = await postJson(
      "/api/auth/change-email/verify",
      { newEmail: "new@example.com", otp: "123456" },
      { token: null },
    );
    assert.equal(r2.status, 401);
  });

  it("validates request inputs and rejects wrong current password (400/401)", async () => {
    const badInput = await postJson("/api/auth/change-email/request", {
      newEmail: "not-an-email",
      currentPassword: "",
    });
    assert.equal(badInput.status, 400);
    const badBody = await badInput.json();
    assert.equal(badBody.errors.length, 2);

    const wrongPwd = await postJson("/api/auth/change-email/request", {
      newEmail: "new@example.com",
      currentPassword: "WrongPassword1!",
    });
    assert.equal(wrongPwd.status, 401);
    assert.equal(
      (await wrongPwd.json()).message,
      messages["auth.changeEmail.invalidCurrentPassword"].en,
    );
    assert.equal(sentEmails.length, 0);
  });

  it("normalizes email, rejects same-as-current (400) and duplicate emails (409)", async () => {
    const sameRes = await postJson(
      "/api/auth/change-email/request",
      { newEmail: "  OLD@EXAMPLE.COM  ", currentPassword: plainPassword },
      { lang: "ar" },
    );
    assert.equal(sameRes.status, 400);
    assert.equal(
      (await sameRes.json()).message,
      messages["auth.changeEmail.sameAsCurrent"].ar,
    );

    const takenRes = await postJson("/api/auth/change-email/request", {
      newEmail: "TAKEN@example.com",
      currentPassword: plainPassword,
    });
    assert.equal(takenRes.status, 409);
    assert.equal(
      (await takenRes.json()).message,
      messages["auth.changeEmail.emailInUse"].en,
    );
    assert.equal(sentEmails.length, 0);
  });

  it("completes the full change-email flow without touching password-reset or registration OTPs", async () => {
    const reqRes = await postJson("/api/auth/change-email/request", {
      newEmail: "  New.Email@Example.com ",
      currentPassword: plainPassword,
    });
    assert.equal(reqRes.status, 200);
    const reqText = await reqRes.text();
    const reqBody = JSON.parse(reqText);
    assert.deepEqual(reqBody, {
      success: true,
      statusCode: 200,
      message: messages["auth.changeEmail.otpSent"].en,
      data: { pendingEmail: "new.email@example.com" },
    });

    assert.equal(sentEmails.length, 1);
    assert.equal(sentEmails[0].to, "new.email@example.com");
    const otp = extractOtpFromHtml(sentEmails[0].html);
    assert.ok(otp);
    assert.ok(!reqText.includes(otp));
    assert.ok(!reqText.includes(plainPassword));

    // User.email must NOT change before verification; isEmailVerified remains true.
    assert.equal(users[0].email, "old@example.com");
    assert.equal(users[0].isEmailVerified, true);
    assert.equal(users[0].pendingEmail, "new.email@example.com");
    assert.notEqual(users[0].pendingEmailOtp, otp);
    assert.equal(await verifyOTP(otp, users[0].pendingEmailOtp), true);

    // Other auth OTP fields untouched.
    assert.equal(users[0].otp, "reg-otp-hash");
    assert.equal(users[0].resetPasswordOtp, "reset-otp-hash");

    const verifyRes = await postJson(
      "/api/auth/change-email/verify",
      { newEmail: "NEW.EMAIL@example.com", otp },
      { lang: "ar" },
    );
    assert.equal(verifyRes.status, 200);
    const verifyText = await verifyRes.text();
    const verifyBody = JSON.parse(verifyText);
    assert.equal(verifyBody.message, messages["auth.changeEmail.success"].ar);
    assert.equal(verifyBody.data.user.email, "new.email@example.com");
    assert.equal(verifyBody.data.user.isEmailVerified, true);
    assert.equal(verifyBody.data.reauthenticationRequired, true);
    assert.equal(verifyBody.data.accessToken, undefined);
    assert.equal(verifyBody.data.refreshToken, undefined);

    // Pending state cleared, refreshToken revoked, unrelated OTPs untouched.
    assert.equal(users[0].email, "new.email@example.com");
    assert.equal(users[0].pendingEmail, null);
    assert.equal(users[0].pendingEmailOtp, null);
    assert.equal(users[0].pendingEmailOtpExpiresAt, null);
    assert.equal(users[0].pendingEmailOtpAttempts, 0);
    assert.equal(users[0].refreshToken, null);
    assert.equal(users[0].otp, "reg-otp-hash");
    assert.equal(users[0].resetPasswordOtp, "reset-otp-hash");

    // Security notification sent to OLD email with no OTP/password/token.
    assert.equal(sentEmails.length, 2);
    assert.equal(sentEmails[1].to, "old@example.com");
    assert.ok(!sentEmails[1].html.includes(otp));
    assert.ok(!sentEmails[1].html.includes(plainPassword));

    // OTP reuse fails.
    const reuseRes = await postJson("/api/auth/change-email/verify", {
      newEmail: "new.email@example.com",
      otp,
    });
    assert.equal(reuseRes.status, 400);
    assert.equal(
      (await reuseRes.json()).message,
      messages["auth.changeEmail.noPendingRequest"].en,
    );
  });

  it("rejects mismatched email and invalidates previous OTP on repeated request", async () => {
    await postJson("/api/auth/change-email/request", {
      newEmail: "first@example.com",
      currentPassword: plainPassword,
    });
    const firstOtp = extractOtpFromHtml(sentEmails[0].html);

    const mismatchRes = await postJson("/api/auth/change-email/verify", {
      newEmail: "other@example.com",
      otp: firstOtp,
    });
    assert.equal(mismatchRes.status, 400);
    assert.equal(
      (await mismatchRes.json()).message,
      messages["auth.changeEmail.emailMismatch"].en,
    );

    // Second request overwrites first OTP and resets attempts.
    users[0].pendingEmailOtpAttempts = 3;
    await postJson("/api/auth/change-email/request", {
      newEmail: "second@example.com",
      currentPassword: plainPassword,
    });
    const secondOtp = extractOtpFromHtml(sentEmails[1].html);
    assert.equal(users[0].pendingEmail, "second@example.com");
    assert.equal(users[0].pendingEmailOtpAttempts, 0);

    // Trying first email/OTP fails.
    const oldReqRes = await postJson("/api/auth/change-email/verify", {
      newEmail: "first@example.com",
      otp: firstOtp,
    });
    assert.equal(oldReqRes.status, 400);
    assert.equal(
      (await oldReqRes.json()).message,
      messages["auth.changeEmail.emailMismatch"].en,
    );

    // Second OTP succeeds.
    const okRes = await postJson("/api/auth/change-email/verify", {
      newEmail: "second@example.com",
      otp: secondOtp,
    });
    assert.equal(okRes.status, 200);
    assert.equal(users[0].email, "second@example.com");
  });

  it("enforces OTP expiration and maximum invalid attempt limit", async () => {
    // Expired OTP
    users[0].pendingEmail = "exp@example.com";
    users[0].pendingEmailOtp = await hashOTP("123456");
    users[0].pendingEmailOtpExpiresAt = new Date(Date.now() - 1000);
    users[0].pendingEmailOtpAttempts = 0;

    const expRes = await postJson("/api/auth/change-email/verify", {
      newEmail: "exp@example.com",
      otp: "123456",
    });
    assert.equal(expRes.status, 400);
    assert.equal(
      (await expRes.json()).message,
      messages["auth.changeEmail.otpExpired"].en,
    );
    assert.equal(users[0].pendingEmail, null);

    // Attempt limit
    users[0].pendingEmail = "limit@example.com";
    users[0].pendingEmailOtp = await hashOTP("654321");
    users[0].pendingEmailOtpExpiresAt = new Date(Date.now() + 600_000);
    users[0].pendingEmailOtpAttempts = 0;

    for (let i = 1; i < OTP.MAX_ATTEMPTS; i += 1) {
      const r = await postJson("/api/auth/change-email/verify", {
        newEmail: "limit@example.com",
        otp: "000000",
      });
      assert.equal(r.status, 400);
      assert.equal(
        (await r.json()).message,
        messages["auth.changeEmail.invalidOtp"].en,
      );
      assert.equal(users[0].pendingEmailOtpAttempts, i);
    }

    const finalFail = await postJson("/api/auth/change-email/verify", {
      newEmail: "limit@example.com",
      otp: "000000",
    });
    assert.equal(finalFail.status, 429);
    assert.equal(
      (await finalFail.json()).message,
      messages["auth.changeEmail.tooManyAttempts"].en,
    );
    assert.equal(users[0].pendingEmail, null);
    assert.equal(users[0].pendingEmailOtp, null);
  });

  it("rolls back pending state if OTP email delivery fails", async () => {
    failSendMail = () => true;
    const res = await postJson("/api/auth/change-email/request", {
      newEmail: "fail@example.com",
      currentPassword: plainPassword,
    });
    assert.equal(res.status, 500);
    assert.equal(users[0].pendingEmail, null);
    assert.equal(users[0].pendingEmailOtp, null);
  });

  it("handles DB P2002 race condition during verification with 409", async () => {
    users[0].pendingEmail = "race@example.com";
    users[0].pendingEmailOtp = await hashOTP("111222");
    users[0].pendingEmailOtpExpiresAt = new Date(Date.now() + 600_000);
    users[0].pendingEmailOtpAttempts = 0;
    forceUniqueViolationOnVerify = true;

    const res = await postJson("/api/auth/change-email/verify", {
      newEmail: "race@example.com",
      otp: "111222",
    });
    assert.equal(res.status, 409);
    assert.equal(
      (await res.json()).message,
      messages["auth.changeEmail.emailInUse"].en,
    );
    assert.equal(users[0].email, "old@example.com");
  });

  it("does not fail committed email change if old-email notification fails", async () => {
    users[0].pendingEmail = "notify@example.com";
    users[0].pendingEmailOtp = await hashOTP("222333");
    users[0].pendingEmailOtpExpiresAt = new Date(Date.now() + 600_000);
    users[0].pendingEmailOtpAttempts = 0;
    failSendMail = (opts) => opts.to === "old@example.com";

    const res = await postJson("/api/auth/change-email/verify", {
      newEmail: "notify@example.com",
      otp: "222333",
    });
    assert.equal(res.status, 200);
    assert.equal(users[0].email, "notify@example.com");
    assert.equal(users[0].refreshToken, null);
  });

  it("still blocks direct email updates via PATCH /api/profile/me", async () => {
    const res = await fetch(`${baseUrl}/api/profile/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${makeToken()}`,
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body: JSON.stringify({ email: "direct@example.com" }),
    });
    assert.equal(res.status, 400);
    assert.equal(
      (await res.json()).message,
      messages["profile.unsupportedFields"].en,
    );
  });

  it("security notification template never includes OTPs or credentials", () => {
    const html = emailChangedNotificationTemplate("Rana");
    assert.ok(html.includes("Rana"));
    assert.ok(!/\b\d{6}\b/.test(html));
  });
});
