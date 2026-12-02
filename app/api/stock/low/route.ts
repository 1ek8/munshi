import { NextResponse } from "next/server";
import { createStockPromise, lowStock, updateCommitment } from "@/lib/store";
import { createTask, getGoogleStatus } from "@/lib/google";
import type { Commitment } from "@/lib/types";

export const dynamic = "force-dynamic";

type GoogleSync = {
  restock?: string;
  promise?: string;
  error?: string;
  connected: boolean;
};

async function syncStockPromise(
  restock: Commitment,
  promise: Commitment,
): Promise<GoogleSync> {
  if (!getGoogleStatus().connected) return { connected: false };

  const result: GoogleSync = { connected: true };
  try {
    const restockTask = await createTask({
      title: `${restock.personName} — ${restock.item} (${restock.qty} ${restock.unit})`,
      notes: restock.note,
      due: restock.dueAt,
    });
    updateCommitment(restock.id, { googleTaskId: restockTask.id });
    result.restock = restockTask.id;

    const promiseTask = await createTask({
      title: `${promise.personName} — ${promise.item} (${promise.qty} ${promise.unit})`,
      notes: promise.note,
      due: promise.dueAt,
    });
    updateCommitment(promise.id, { googleTaskId: promiseTask.id });
    result.promise = promiseTask.id;
  } catch (error) {
    result.error =
      error instanceof Error ? error.message : "Google sync failed";
  }
  return result;
}

export async function POST(request: Request) {
  const body = (await request.json()) as { sku?: string };
  if (!body.sku) {
    return NextResponse.json({ error: "sku is required" }, { status: 400 });
  }

  const result = createStockPromise(body.sku);
  if (!result) {
    return NextResponse.json({ error: "stock item not found" }, { status: 404 });
  }

  const google = await syncStockPromise(result.restock, result.promise);
  return NextResponse.json({ ...result, google });
}

export async function GET() {
  return NextResponse.json({ low: lowStock() });
}
