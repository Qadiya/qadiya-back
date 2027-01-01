import otpGenerator from "otp-generator";
import bcrypt from "bcryptjs";
import { OTP } from "../constants/constants.js";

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

export const hashOTP = (otp) => {
  return bcrypt.hash(otp, 10);
};

export const verifyOTP = (otp, hashedOTP) => {
  return bcrypt.compare(otp, hashedOTP);
};
