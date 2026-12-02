"use client";

import type { Parsed } from "@/lib/types";
import { humanDue } from "@/lib/dates";
import {
  AlertIcon,
  CalendarIcon,
  CheckIcon,
  ListIcon,
  SparkIcon,
} from "./icons";

export default function ConfirmCard({
  parsed,
  saving,
  googleConnected,
  onSave,
  onEdit,
  onCancel,
}: {
  parsed: Parsed;
  saving: boolean;
  googleConnected: boolean;
  onSave: () => void;
  onEdit: () => void;
  onCancel: () => void;
}) {
  const canSave = Boolean(parsed.personName && parsed.item);
  const lowConfidence = parsed.confidence < 0.75;

  const Icon =
    parsed.kind === "event"
      ? CalendarIcon
      : parsed.kind === "payment"
        ? CheckIcon
        : ListIcon;

  const destination =
    parsed.kind === "event"
      ? "Google Calendar + 30 min reminder"
      : parsed.kind === "payment"
        ? "Google Tasks + WhatsApp nudge"
        : "Google Tasks";

  return (
    <div className="soft-in">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-paper">
          <SparkIcon size={15} />
        </span>
        <div>
          <p className="text-[13px] font-semibold">
            {lowConfidence ? "Check karein" : "Samajh gaya"}
          </p>
          <p className="text-[11px] text-clay">
            {lowConfidence
              ? "Thoda clear nahi tha — theek karein."
              : "Ek baar confirm kar lein."}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-cream/50 p-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron/10 text-saffron">
            <Icon size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold leading-tight">
              {parsed.personName ?? "Kaun?"}
            </p>
            <p className="mt-1 text-[13px] text-clay">
              {parsed.item ?? "Kya?"}
              {parsed.qty ? ` · ${parsed.qty} ${parsed.unit ?? ""}` : ""}
              {parsed.amount ? ` · ₹${parsed.amount}` : ""}
            </p>
            <p className="mt-2 text-[13px] font-semibold">
              {parsed.dueAt ? humanDue(parsed.dueAt) : "Tareekh nahi mili"}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-3">
          <span className="chip">{destination}</span>
          {googleConnected ? (
            <span className="chip border-leaf/20 bg-leaf/[0.06] text-leaf">
              Google live
            </span>
          ) : (
            <span className="chip border-saffron/20 bg-saffron/[0.06] text-saffron">
              Demo save
            </span>
          )}
        </div>
      </div>

      {lowConfidence || parsed.missing.length > 0 ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-saffron/20 bg-saffron/[0.06] p-3 text-[11px] leading-relaxed text-saffron-dark">
          <AlertIcon size={14} className="mt-0.5 shrink-0" />
          <span>
            {parsed.missing.length > 0
              ? `Adhoora: ${parsed.missing.join(", ")}. “Badlo” se dobara bolein.`
              : "Naam ya tareekh thoda clear nahi tha. “Badlo” se sudhaar lein."}
          </span>
        </div>
      ) : null}

      <div className="mt-4 space-y-2">
        <button
          type="button"
          onClick={onSave}
          disabled={!canSave || saving}
          className="btn-saffron w-full"
        >
          {saving ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Save ho raha hai...
            </>
          ) : (
            <>
              <CheckIcon size={16} />
              Haan, save karein
            </>
          )}
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onEdit}
            disabled={saving}
            className="btn-ghost flex-1"
          >
            Badlo
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="btn-ghost flex-1 text-clay"
          >
            Cancel
          </button>
        </div>
      </div>

      {!googleConnected ? (
        <p className="mt-3 text-center text-[10px] leading-relaxed text-clay">
          Google connect nahi hai — vaada local save hoga. Settings se connect
          kar sakte hain.
        </p>
      ) : null}
    </div>
  );
}
