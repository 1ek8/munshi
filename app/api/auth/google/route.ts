import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { getAuthUrl, isGoogleConfigured } from "@/lib/google";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);

  const base = process.env.APP_URL || "http://localhost:3000";

  if (!isGoogleConfigured()) {
    return NextResponse.redirect(new URL("/?google=missing", base));
  }

  const state = randomBytes(16).toString("hex");
  const jar = await cookies();
  jar.set("g_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: url.protocol === "https:",
    path: "/",
    maxAge: 600,
  });

  return NextResponse.redirect(getAuthUrl(state));
}
