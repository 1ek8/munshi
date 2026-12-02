import { NextResponse } from "next/server";
import { closeCommitment, readDb } from "@/lib/store";
import { completeTask, getGoogleStatus } from "@/lib/google";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const commitment = readDb().commitments.find((c) => c.id === id);
  if (!commitment) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ commitment });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = (await request.json()) as { status?: string };
  const existing = readDb().commitments.find((c) => c.id === id);
  if (!existing) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  if (body.status !== "done") {
    return NextResponse.json({ error: "unsupported status" }, { status: 400 });
  }

  const commitment = closeCommitment(id);
  let google: { kind: string; error?: string } = { kind: "not_connected" };

  if (getGoogleStatus().connected && existing.googleTaskId) {
    try {
      await completeTask(existing.googleTaskId);
      google = { kind: "task_completed" };
    } catch (error) {
      google = {
        kind: "failed",
        error: error instanceof Error ? error.message : "Google update failed",
      };
    }
  }

  return NextResponse.json({ commitment, google });
}
