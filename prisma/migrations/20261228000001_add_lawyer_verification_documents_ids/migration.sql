ALTER TABLE `LawyerVerification`
ADD COLUMN `lawyerCardPublicId` VARCHAR(255) NULL,
ADD COLUMN `identityProofPublicId` VARCHAR(255) NULL,
ADD COLUMN `professionalImagePublicId` VARCHAR(255) NULL;