-- AlterTable
ALTER TABLE `User`
    ADD COLUMN `pendingEmail` VARCHAR(255) NULL,
    ADD COLUMN `pendingEmailOtp` VARCHAR(255) NULL,
    ADD COLUMN `pendingEmailOtpExpiresAt` DATETIME(3) NULL,
    ADD COLUMN `pendingEmailOtpAttempts` INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX `User_pendingEmail_idx` ON `User`(`pendingEmail`);
