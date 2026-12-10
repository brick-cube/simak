import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";

import { db } from "@/prisma/db";

const SESSION_COOKIE = "simak_admin_session";
const SESSION_DURATION_DAYS = 7;

function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(adminId: number): Promise<void> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + SESSION_DURATION_DAYS);

  await db.orm.public.AdminSession.create({
    tokenHash,
    adminId,
    expiresAt,
  });

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  // Prisma's query runner creates a UUID per statement; keep that read out of prerendering.
  await io();
  const tokenHash = hashSessionToken(token);

  const session = await db.orm.public.AdminSession
    .where({ tokenHash })
    .first();

  if (!session) {
    return null;
  }

  if (session.revokedAt || session.expiresAt <= new Date()) {
    return null;
  }

  const admin = await db.orm.public.AdminUser
    .where({ id: session.adminId })
    .first();

  if (!admin || !admin.isActive) {
    return null;
  }

  return {
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
    sessionId: session.id,
  };
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    const tokenHash = hashSessionToken(token);

    const session = await db.orm.public.AdminSession
      .where({ tokenHash })
      .first();

    if (session && !session.revokedAt) {
      await db.orm.public.AdminSession
        .where({ id: session.id })
        .update({ revokedAt: new Date() });
    }
  }

  cookieStore.delete(SESSION_COOKIE);
}
