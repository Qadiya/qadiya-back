UPDATE `User`
SET `otp` = NULL,
    `otpExpiresAt` = NULL,
    `resetPasswordOtp` = NULL,
    `resetPasswordOtpExpiresAt` = NULL;

ALTER TABLE `User`
  MODIFY `otp` VARCHAR(255) NULL,
  MODIFY `resetPasswordOtp` VARCHAR(255) NULL;
