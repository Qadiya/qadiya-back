import otpGenerator from "otp-generator";
import { OTP } from "../constants/constants.js";
import transporter from "../config/email.js";
import {
  verifyEmailTemplate,
  resetPasswordTemplate,
} from "../views/email_template.js";

export const generateOTP = () => {
  return otpGenerator.generate(OTP.LENGTH, {
    upperCaseAlphabets: false,
    lowerCaseAlphabets: false,
    specialChars: false,
    digits: true,
  });
};

export const generateOTPExpiration = () => {
  const expiresAt = new Date();

  expiresAt.setMinutes(expiresAt.getMinutes() + OTP.EXPIRES_IN_MINUTES);

  return expiresAt;
};

export const isOTPExpired = (expirationDate) => {
  return new Date() > expirationDate;
};

export const sendOTPEmail = async (email, name, otp) => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to: email,
    subject: "Qadiya - Email Verification",

    html: verifyEmailTemplate(name, otp),

    attachments: [
      {
        filename: "logo.png",
        path: "./src/assets/logo.png",
        cid: "Qadiya",
      },
    ],
  });
};

export const resentPasswordOTPEmail = async (email, name, otp) => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to: email,
    subject: "Qadiya - Reset Password OTP",

    html: resetPasswordTemplate(name, otp),

    attachments: [
      {
        filename: "logo.png",
        path: "./src/assets/logo.png",
        cid: "Qadiya",
      },
    ],
  });
};
