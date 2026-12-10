import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { getCurrentSession } from "@/lib/auth/session";

export async function GET() {
  try {
    const session = await getCurrentSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          admin: null,
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      admin: session.admin,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("Session validation error:", error);

    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        admin: null,
      },
      { status: 500 }
    );
  }
}
