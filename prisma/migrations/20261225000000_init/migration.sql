-- CreateTable
CREATE TABLE `User` (
    `userId` CHAR(36) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `mobile` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `image` VARCHAR(191) NULL,
    `location` VARCHAR(191) NULL,
    `role` ENUM('ADMIN', 'LAWYER', 'CLIENT') NOT NULL,
    `isEmailVerified` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `acceptedPrivacyPolicy` BOOLEAN NOT NULL DEFAULT false,
    `otp` VARCHAR(255) NULL,
    `otpExpiresAt` DATETIME(3) NULL,
    `resetPasswordOtp` VARCHAR(255) NULL,
    `resetPasswordOtpExpiresAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `refreshToken` TEXT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    UNIQUE INDEX `User_mobile_key`(`mobile`),
    INDEX `User_role_createdAt_idx`(`role`, `createdAt`),
    PRIMARY KEY (`userId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Client` (
    `clientId` CHAR(36) NOT NULL,
    `userId` CHAR(36) NOT NULL,

    UNIQUE INDEX `Client_userId_key`(`userId`),
    PRIMARY KEY (`clientId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Lawyer` (
    `lawyerId` CHAR(36) NOT NULL,
    `userId` CHAR(36) NOT NULL,
    `yearsOfExperience` INTEGER NOT NULL DEFAULT 0,
    `canPost` BOOLEAN NOT NULL DEFAULT false,
    `rating` DOUBLE NULL,

    UNIQUE INDEX `Lawyer_userId_key`(`userId`),
    PRIMARY KEY (`lawyerId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Admin` (
    `adminId` CHAR(36) NOT NULL,
    `userId` CHAR(36) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Admin_userId_key`(`userId`),
    PRIMARY KEY (`adminId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LawyerVerification` (
    `verificationId` CHAR(36) NOT NULL,
    `lawyerId` CHAR(36) NOT NULL,
    `adminId` CHAR(36) NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `submittedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `reviewedAt` DATETIME(3) NULL,
    `correctionNote` TEXT NULL,
    `rejectionReason` TEXT NULL,
    `lawyerCard` TEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `LawyerVerification_lawyerId_key`(`lawyerId`),
    INDEX `LawyerVerification_status_submittedAt_idx`(`status`, `submittedAt`),
    INDEX `LawyerVerification_adminId_idx`(`adminId`),
    PRIMARY KEY (`verificationId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Client` ADD CONSTRAINT `Client_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`userId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Lawyer` ADD CONSTRAINT `Lawyer_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`userId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Admin` ADD CONSTRAINT `Admin_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`userId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LawyerVerification` ADD CONSTRAINT `LawyerVerification_lawyerId_fkey` FOREIGN KEY (`lawyerId`) REFERENCES `Lawyer`(`lawyerId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LawyerVerification` ADD CONSTRAINT `LawyerVerification_adminId_fkey` FOREIGN KEY (`adminId`) REFERENCES `Admin`(`adminId`) ON DELETE SET NULL ON UPDATE CASCADE;

