import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchangeCode } from "@/lib/google";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const expected = jar.get("g_state")?.value;

  const base = process.env.APP_URL || "http://localhost:3000";

  if (!code || !state || state !== expected) {
    return NextResponse.redirect(new URL("/?google=state", base));
  }

  try {
    await exchangeCode(code);
    jar.delete("g_state");
    return NextResponse.redirect(new URL("/?google=connected", base));
  } catch {
    return NextResponse.redirect(new URL("/?google=error", base));
  }
}
