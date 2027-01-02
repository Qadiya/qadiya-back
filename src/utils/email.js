import nodemailer from "nodemailer";
const port = Number(process.env.MAIL_PORT);
import {
  verifyEmailTemplate,
  resetPasswordTemplate,
  changeEmailTemplate,
  emailChangedNotificationTemplate,
} from "../views/email_template.js";
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port,
  secure: port === 465,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export default transporter;

export const sendOTPEmail = async (email, name, otp) => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to: email,
    subject: "Qadiya - Email Verification",

    html: verifyEmailTemplate(name, otp),
  });
};

export const resentPasswordOTPEmail = async (email, name, otp) => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to: email,
    subject: "Qadiya - Reset Password OTP",

    html: resetPasswordTemplate(name, otp),
  });
};

export const sendChangeEmailOTPEmail = async (email, name, otp) => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to: email,
    subject: "Qadiya - Confirm Email Change",

    html: changeEmailTemplate(name, otp),
  });
};

export const sendEmailChangedNotification = async (email, name) => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to: email,
    subject: "Qadiya - Security Alert: Email Changed",

    html: emailChangedNotificationTemplate(name),
  });
};
