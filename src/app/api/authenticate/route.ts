import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { AUTH_MAX_AGE_SECONDS, createAuthToken } from "@/lib/auth-token";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { password } = body;
  const correctPassword = process.env.PAGE_ACCESS_PASSWORD;

  if (!correctPassword) {
    console.error("PAGE_ACCESS_PASSWORD environment variable is not set");
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }

  if (password === correctPassword) {
    const response = NextResponse.json({ success: true }, { status: 200 });

    response.headers.set(
      "Set-Cookie",
      cookie.serialize("authToken", createAuthToken(correctPassword), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: AUTH_MAX_AGE_SECONDS,
        sameSite: "strict",
        path: "/",
      }),
    );

    return response;
  }
    return NextResponse.json({ message: "Incorrect password" }, { status: 401 });
}
