"use client";

import type { Commitment } from "@/lib/types";
import { humanDue, isOverdue } from "@/lib/dates";
import {
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ListIcon,
} from "./icons";

export default function CommitmentCard({
  commitment,
  onClose,
  muted = false,
}: {
  commitment: Commitment;
  onClose?: (id: string) => void;
  muted?: boolean;
}) {
  const done = commitment.status === "done";
  const overdue =
    commitment.status === "open" && isOverdue(commitment.dueAt);
  const dim = done || muted;

  const Icon =
    commitment.kind === "event"
      ? CalendarIcon
      : commitment.kind === "payment"
        ? CheckCircleIcon
        : ListIcon;

  const iconClass =
    commitment.kind === "event"
      ? "bg-saffron/10 text-saffron"
      : commitment.kind === "payment"
        ? "bg-leaf/10 text-leaf"
        : "bg-ink/5 text-ink";

  return (
    <div
      className={`card p-3.5 transition ${
        overdue ? "border-saffron/30" : ""
      } ${dim ? "opacity-55" : ""}`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconClass}`}
        >
          <Icon size={17} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p
              className={`truncate text-[13px] font-semibold ${
                done ? "line-through decoration-clay/40" : ""
              }`}
            >
              {commitment.personName}
            </p>
            <span
              className={`shrink-0 text-[10px] font-medium ${
                overdue ? "text-saffron" : "text-clay"
              }`}
            >
              {commitment.dueAt
                ? overdue
                  ? "late"
                  : humanDue(commitment.dueAt)
                : "bina tareekh"}
            </span>
          </div>

          <p className="mt-0.5 truncate text-[12px] text-clay">
            {commitment.item}
            {commitment.qty
              ? ` · ${commitment.qty} ${commitment.unit ?? ""}`
              : ""}
            {commitment.amount ? ` · ₹${commitment.amount}` : ""}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="chip">
              {commitment.kind === "event"
                ? "Calendar"
                : commitment.kind === "payment"
                  ? "Payment"
                  : "Task"}
            </span>
            {commitment.groupId ? (
              <span className="chip border-saffron/20 bg-saffron/[0.06] text-saffron">
                Stock
              </span>
            ) : null}
            {commitment.googleTaskId || commitment.googleEventId ? (
              <span className="chip border-leaf/20 bg-leaf/[0.06] text-leaf">
                Google
              </span>
            ) : null}
          </div>
        </div>

        {!done && onClose ? (
          <button
            type="button"
            onClick={() => onClose(commitment.id)}
            className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-clay transition hover:border-leaf/30 hover:bg-leaf/10 hover:text-leaf"
            aria-label={`${commitment.personName} ka vaada ho gaya`}
            title="Ho gaya"
          >
            <CheckIcon size={14} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
