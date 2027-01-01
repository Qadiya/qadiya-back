import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  console.log("lawyerVerification:", typeof prisma.lawyerVerification);
} finally {
  await prisma.$disconnect();
}
