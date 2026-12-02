"use client";

import type { AppState } from "@/lib/types";
import {
  CheckIcon,
  GoogleIcon,
  LinkIcon,
  MicIcon,
  SparkIcon,
  WhatsAppIcon,
  XIcon,
} from "./icons";

function StatusDot({ on }: { on: boolean }) {
  return (
    <span
      className={`h-1.5 w-1.5 rounded-full ${on ? "bg-leaf" : "bg-clay/40"}`}
    />
  );
}

function KeyRow({
  icon,
  label,
  status,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  status: string;
  note: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-line/70 py-3 last:border-0">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-clay">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12px] font-semibold">{label}</p>
          <span className="text-[10px] font-medium text-clay">{status}</span>
        </div>
        <p className="mt-0.5 text-[10px] leading-relaxed text-clay">{note}</p>
      </div>
    </div>
  );
}

export default function SettingsSheet({
  state,
  onClose,
  onConnect,
  onDisconnect,
  onRefresh,
}: {
  state: AppState;
  onClose: () => void;
  onConnect: () => void;
  onDisconnect: () => Promise<void>;
  onRefresh: () => Promise<void>;
}) {
  const googleStatus = state.google.connected
    ? "Connected"
    : state.google.configured
      ? "Ready"
      : "Keys not set";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="sheet-up w-full max-w-[460px] rounded-t-[30px] border border-line bg-paper p-5 shadow-lift sm:rounded-[30px]">
        <div className="flex items-center justify-between">
          <div>
            <p className="label">Settings</p>
            <h2 className="mt-1 text-[18px] font-bold tracking-tight">
              Connections
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="icon-btn"
            aria-label="Band karein"
          >
            <XIcon size={18} />
          </button>
        </div>

        <div className="mt-3 rounded-2xl border border-line bg-cream/40 px-3.5">
          <KeyRow
            icon={<GoogleIcon size={15} />}
            label="Google Tasks + Calendar"
            status={googleStatus}
            note={
              state.google.connected
                ? state.google.email ?? "Tasks aur Calendar live sync."
                : state.google.configured
                  ? "Connect karein — tasks aur events live jayenge."
                  : "GOOGLE_CLIENT_ID aur SECRET add karein."
            }
          />
          <KeyRow
            icon={<MicIcon size={15} />}
            label="Wispr"
            status={state.keys.wispr ? "Set" : "Not set"}
            note={
              state.keys.wispr
                ? "Wispr adapter configured."
                : "Browser voice chal raha hai. WISPR_API_KEY optional."
            }
          />
          <KeyRow
            icon={<SparkIcon size={15} />}
            label="AI parser"
            status={state.keys.llm ? "Set" : "Rule-based"}
            note={
              state.keys.llm
                ? "LLM parser available."
                : "Hinglish rule parser — no key needed."
            }
          />
          <KeyRow
            icon={<WhatsAppIcon size={15} />}
            label="WhatsApp"
            status={state.keys.whatsapp ? "Set" : "Demo outbox"}
            note={
              state.keys.whatsapp
                ? "Cloud API configured."
                : "Outbox simulation + wa.me links."
            }
          />
        </div>

        <div className="mt-4 space-y-2">
          {state.google.connected ? (
            <button
              type="button"
              onClick={async () => {
                await onDisconnect();
                await onRefresh();
              }}
              className="btn-ghost w-full text-saffron"
            >
              Disconnect Google
            </button>
          ) : state.google.configured ? (
            <button
              type="button"
              onClick={onConnect}
              className="btn-primary w-full"
            >
              <LinkIcon size={15} />
              Connect Google
            </button>
          ) : (
            <div className="rounded-xl border border-dashed border-line p-3 text-[10px] leading-relaxed text-clay">
              Google connect karne ke liye{" "}
              <span className="font-mono text-[9px] text-ink">
                .env.local
              </span>{" "}
              mein client ID aur secret add karein. App bina keys ke bhi
              chalta hai.
            </div>
          )}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-leaf/15 bg-leaf/[0.05] p-3">
          <CheckIcon size={13} className="mt-0.5 shrink-0 text-leaf" />
          <p className="text-[10px] leading-relaxed text-clay">
            Demo mode mein bhi poora voice loop chalta hai. Google connect
            karne par wahi vaade Tasks/Calendar mein live likhe jaate hain.
          </p>
        </div>

        <p className="mt-3 text-center text-[9px] text-clay">
          Munshi prototype · local JSON store · v1
        </p>
      </div>
    </div>
  );
}
