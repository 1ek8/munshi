import { NextResponse } from "next/server";
import {
  addMessage,
  createCommitment,
  findPerson,
  readDb,
  updateCommitment,
} from "@/lib/store";
import { createEvent, createTask, getGoogleStatus } from "@/lib/google";
import { sendWhatsApp } from "@/lib/whatsapp";
import { humanDue } from "@/lib/dates";
import type { Commitment, Parsed } from "@/lib/types";

export const dynamic = "force-dynamic";

type GoogleSync =
  | { kind: "event" | "task"; id: string }
  | { kind: "not_connected" }
  | { kind: "failed"; error: string };

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<Parsed>;

  if (!body.personName || !body.item) {
    return NextResponse.json(
      { error: "personName and item are required" },
      { status: 400 },
    );
  }

  const db = readDb();
  const person = body.personId
    ? db.people.find((p) => p.id === body.personId)
    : findPerson(db, body.personName);

  const kind = body.kind ?? "task";
  const personName = person?.name ?? body.personName;
  const item = body.item;
  const dueAt =
    body.dueAt ??
    (kind === "event"
      ? new Date(Date.now() + 60 * 60 * 1000).toISOString()
      : undefined);

  let commitment = createCommitment({
    personId: person?.id,
    personName,
    item,
    qty: body.qty,
    unit: body.unit,
    amount: body.amount,
    kind,
    dueAt,
    source: "voice",
    note: body.note,
    confidence: body.confidence,
  });

  let google: GoogleSync = { kind: "not_connected" };
  if (getGoogleStatus().connected) {
    try {
      if (kind === "event") {
        const event = await createEvent({
          summary: `${personName} — ${item}${body.qty ? ` (${body.qty} ${body.unit ?? ""})` : ""}`,
          description: commitment.note ?? "Munshi voice commitment",
          start: dueAt as string,
        });
        commitment =
          updateCommitment(commitment.id, {
            googleEventId: event.id,
          }) ?? commitment;
        google = { kind: "event", id: event.id };
      } else {
        const task = await createTask({
          title:
            kind === "payment"
              ? `${personName} — ₹${body.amount ?? "payment"}`
              : `${personName} — ${item}${body.qty ? ` (${body.qty} ${body.unit ?? ""})` : ""}`,
          notes: commitment.note,
          due: dueAt,
        });
        commitment =
          updateCommitment(commitment.id, {
            googleTaskId: task.id,
          }) ?? commitment;
        google = { kind: "task", id: task.id };
      }
    } catch (error) {
      google = {
        kind: "failed",
        error: error instanceof Error ? error.message : "Google sync failed",
      };
    }
  }

  const bodyText =
    kind === "payment"
      ? `${personName}, ₹${body.amount ?? ""} ka payment ${
          dueAt ? `${humanDue(dueAt)} tak` : ""
        } yaad dilaya ja raha hai.`
      : `${personName}, aapka ${
          body.qty ? `${body.qty} ${body.unit ?? ""} ` : ""
        }${item} ${dueAt ? `${humanDue(dueAt)} tak` : ""} pahunch jayega.`;

  const whatsapp = await sendWhatsApp(person?.phone ?? "", bodyText);

  addMessage({
    to: personName,
    phone: person?.phone,
    body: bodyText,
    direction: "out",
    channel: "whatsapp",
    commitmentId: commitment.id,
  });

  return NextResponse.json({
    commitment: commitment as Commitment,
    google,
    whatsapp,
  });
}
