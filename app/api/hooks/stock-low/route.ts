import { NextResponse } from "next/server";
import { createStockPromise, updateCommitment } from "@/lib/store";
import { createTask, getGoogleStatus } from "@/lib/google";
import type { Commitment } from "@/lib/types";

export const dynamic = "force-dynamic";

async function sync(
  restock: Commitment,
  promise: Commitment,
): Promise<{ connected: boolean; error?: string }> {
  if (!getGoogleStatus().connected) return { connected: false };
  try {
    const restockTask = await createTask({
      title: `${restock.personName} — ${restock.item} (${restock.qty} ${restock.unit})`,
      notes: restock.note,
      due: restock.dueAt,
    });
    updateCommitment(restock.id, { googleTaskId: restockTask.id });

    const promiseTask = await createTask({
      title: `${promise.personName} — ${promise.item} (${promise.qty} ${promise.unit})`,
      notes: promise.note,
      due: promise.dueAt,
    });
    updateCommitment(promise.id, { googleTaskId: promiseTask.id });
    return { connected: true };
  } catch (error) {
    return {
      connected: true,
      error: error instanceof Error ? error.message : "Google sync failed",
    };
  }
}

export async function POST(request: Request) {
  const body = (await request.json()) as { sku?: string; source?: string };
  if (!body.sku) {
    return NextResponse.json({ error: "sku is required" }, { status: 400 });
  }

  const result = createStockPromise(body.sku);
  if (!result) {
    return NextResponse.json({ error: "stock item not found" }, { status: 404 });
  }

  const google = await sync(result.restock, result.promise);
  return NextResponse.json({
    ...result,
    google,
    source: body.source ?? "webhook",
  });
}
