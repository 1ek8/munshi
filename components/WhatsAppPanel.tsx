"use client";

import type { Message } from "@/lib/types";
import { formatISTTime } from "@/lib/dates";
import { SendIcon, WhatsAppIcon } from "./icons";

function digits(phone?: string): string {
  return (phone ?? "").replace(/\D/g, "");
}

export default function WhatsAppPanel({
  messages,
}: {
  messages: Message[];
}) {
  const recent = messages.slice(-7);

  return (
    <aside className="card flex min-w-0 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-line/80 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8f5ee] text-[#1f7a4d] ring-1 ring-[#cfe8da]">
            <WhatsAppIcon size={16} />
          </span>
          <div>
            <p className="text-[13px] font-bold leading-none">WhatsApp</p>
            <p className="mt-1 text-[10px] text-clay">Customer outbox</p>
          </div>
        </div>
        <span className="chip border-leaf/20 bg-leaf/[0.06] text-leaf">
          <SendIcon size={11} />
          {recent.filter((message) => message.direction === "out").length}
        </span>
      </div>

      <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {recent.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line p-4 text-center">
            <p className="text-[11px] font-medium text-clay">
              Abhi koi message nahi.
            </p>
            <p className="mt-1 text-[10px] text-clay/80">
              Vaada banate hi customer ko update jayega.
            </p>
          </div>
        ) : (
          recent.map((message) => {
            const out = message.direction === "out";
            return (
              <div
                key={message.id}
                className={`flex ${out ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3 py-2 text-[11px] leading-relaxed ${
                    out
                      ? "rounded-br-md bg-leaf text-white"
                      : "rounded-bl-md border border-line bg-white text-ink"
                  }`}
                >
                  <p className="mb-0.5 text-[9px] font-semibold opacity-70">
                    {out ? `To ${message.to}` : message.to}
                  </p>
                  <p>{message.body}</p>
                  <div
                    className={`mt-1 flex items-center justify-between gap-2 text-[8px] ${
                      out ? "text-white/60" : "text-clay"
                    }`}
                  >
                    <span>{formatISTTime(message.at)}</span>
                    {out && message.phone ? (
                      <a
                        href={`https://wa.me/${digits(message.phone)}?text=${encodeURIComponent(
                          message.body,
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold underline underline-offset-2"
                      >
                        Open
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-line/80 px-4 py-2.5">
        <p className="text-[9px] leading-relaxed text-clay">
          Demo outbox. WhatsApp Cloud API key set karein to real send hoga.
        </p>
      </div>
    </aside>
  );
}
