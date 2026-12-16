
import "dotenv/config";
import app from "./app.js";

import prisma from './src/config/db.js';

try {
  await prisma.$connect();
  console.log('Database Connected Successfully');
} catch (error) {
  console.error('Database Connection Failed:', error);
}
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Qadiya Server running on port ${PORT}`);
});


