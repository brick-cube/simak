
import "dotenv/config";

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { hashPassword } from "../lib/auth/password";
import { db } from "../prisma/db";

async function main() {
  const rl = createInterface({ input: stdin, output: stdout });

  try {
    const name = (await rl.question("Administrator name: ")).trim();
    const email = (
      await rl.question("Administrator email: ")
    ).trim().toLowerCase();

    const password = await rl.question("Administrator password: ");

    if (!name || !email || password.length < 12) {
      throw new Error(
        "Name and email are required. Password must be at least 12 characters."
      );
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new Error("Password must not exceed 72 UTF-8 bytes.");
    }

    await db.connect();

    const existingAdmin = await db.orm.public.AdminUser
      .where({ email })
      .first();

    if (existingAdmin) {
      throw new Error("An account with this email already exists.");
    }

    const passwordHash = await hashPassword(password);

    const admin = await db.orm.public.AdminUser.create({
      name,
      email,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    });

    console.log("\nAdministrator created successfully.");
    console.log(`ID: ${admin.id}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
  } finally {
    rl.close();
  }
}

main()
  .catch((error: unknown) => {
    console.error("\nAdministrator creation failed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    // This is a one-time CLI process.
    process.exit();
  });
