import otpGenerator from "otp-generator";
import bcrypt from "bcryptjs";
import { OTP } from "../constants/constants.js";

export const generateOTP = async () => {
  const otp = otpGenerator.generate(OTP.LENGTH, {
    upperCaseAlphabets: false,
    lowerCaseAlphabets: false,
    specialChars: false,
    digits: true,
  });

  return await bcrypt.hash(otp, 10);
};

export const generateOTPExpiration = () => {
  const expiresAt = new Date();

  expiresAt.setMinutes(expiresAt.getMinutes() + OTP.EXPIRES_IN_MINUTES);

  return expiresAt;
};