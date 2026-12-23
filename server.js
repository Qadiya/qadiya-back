import "dotenv/config";
import app from "./app.js";
import dotenv from "dotenv";
import prisma from "./src/config/prisma.js";
dotenv.config();

// connection
try {
  await prisma.$connect();
  console.log("Database Connected Successfully");
} catch (error) {
  console.error("Database Connection Failed:", error);
  throw error;
}
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Qadiya Server running on port ${PORT}`);
    console.log(`Swagger Docs: http://localhost:${PORT}/api-docs`);
});
