import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { applyCorrection, parseTranscript } from "@/lib/parser";
import type { Parsed } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    transcript?: string;
    pending?: Parsed;
  };

  if (!body.transcript || typeof body.transcript !== "string") {
    return NextResponse.json(
      { error: "transcript is required" },
      { status: 400 },
    );
  }

  const db = readDb();

  if (body.pending) {
    const parsed = applyCorrection(body.pending, body.transcript);
    return NextResponse.json({ parsed, corrected: true });
  }

  const parsed = parseTranscript(body.transcript, db.people);
  return NextResponse.json({ parsed, corrected: false });
}
