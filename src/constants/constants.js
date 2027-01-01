import bcrypt from "bcryptjs";
export const OTP = {
  LENGTH: 6,
  EXPIRES_IN_MINUTES: 10,
};

export const roles = {
  ADMIN: "admin",
  LAWYER: "lawyer",
  CLIENT: "client",
};

export const hashPassword = async (password) => {
  return bcrypt.hash(password, 12);
};
