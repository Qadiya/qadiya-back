
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const mobile = process.env.ADMIN_MOBILE;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !mobile || !password) {
    throw new Error("Missing admin environment variables");
  }

  if (password.length < 8) {
    throw new Error("Admin password must be at least 8 characters");
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { mobile }],
    },
  });

  if (existingUser) {
    throw new Error(
      "The admin email or mobile already exists. Choose unused values."
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const adminUser = await prisma.user.create({
    data: {
      name,
      email,
      mobile,
      password: hashedPassword,
      role: "ADMIN",
      isEmailVerified: true,
      isActive: true,
      acceptedPrivacyPolicy: true,
      admin: {
        create: {},
      },
    },
    select: {
      userId: true,
      name: true,
      email: true,
      role: true,
      isEmailVerified: true,
      admin: {
        select: {
          adminId: true,
        },
      },
    },
  });

  console.log("Test admin created successfully:");
  console.log(JSON.stringify(adminUser, null, 2));
}

main()
  .catch((error) => {
    console.error("Failed to create test admin:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

