-- AlterTable
ALTER TABLE `LawyerVerification`
ADD COLUMN `identityProof` TEXT NULL,
ADD COLUMN `professionalImage` TEXT NULL;

-- CreateTable
CREATE TABLE `Lawyer_Specialization` (
    `lawyerId` CHAR(36) NOT NULL,
    `specialization` VARCHAR(100) NOT NULL,

    PRIMARY KEY (`lawyerId`, `specialization`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Lawyer_Specialization`
ADD CONSTRAINT `Lawyer_Specialization_lawyerId_fkey`
FOREIGN KEY (`lawyerId`)
REFERENCES `Lawyer`(`lawyerId`)
ON DELETE CASCADE ON UPDATE CASCADE;