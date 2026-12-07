import { NextResponse } from "next/server";
import { db } from "@/prisma/db";

export async function GET() {
  try {
    await db.connect();

    const admins = await db.orm.public.AdminUser.all();

    return NextResponse.json({
      success: true,
      message: "Database connection successful",
      adminCount: admins.length,
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    return NextResponse.json(
      { success: false, message: "Database connection failed" },
      { status: 500 }
    );
  }
}