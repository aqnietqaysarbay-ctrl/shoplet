// Makes an existing account an admin.
// Run it like this: npm run make-admin -- you@example.com
import "dotenv/config";
import { prisma } from "../lib/prisma.js";

const email = process.argv[2];

if (!email) {
  console.error("Write the email: npm run make-admin -- you@example.com");
  process.exitCode = 1;
} else {
  const user = await prisma.user.findUnique({ where: { email: email } });

  if (!user) {
    console.error("No account with this email. Register on the site first.");
    process.exitCode = 1;
  } else {
    await prisma.user.update({
      where: { id: user.id },
      data: { role: "admin" },
    });
    console.log(user.email + " is now an admin.");
  }
}

await prisma.$disconnect();
