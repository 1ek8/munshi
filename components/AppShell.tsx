"use client";

import { useEffect, useMemo, useState } from "react";
import type { AppState, Commitment, Parsed } from "@/lib/types";
import { humanDue, isOverdue, relativeDay } from "@/lib/dates";
import CaptureSheet from "./CaptureSheet";
import CommitmentCard from "./CommitmentCard";
import GooglePanel from "./GooglePanel";
import StockPanel from "./StockPanel";
import WhatsAppPanel from "./WhatsAppPanel";
import SettingsSheet from "./SettingsSheet";
import {
  BoxIcon,
  CalendarIcon,
  CheckCircleIcon,
  ListIcon,
  MicIcon,
  SettingsIcon,
  SparkIcon,
} from "./icons";

type Tab = "aaj" | "vaade" | "stock";

function dateLabel(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

function sortCommitments(commitments: Commitment[]): Commitment[] {
  return [...commitments].sort((a, b) => {
    const aDone = a.status === "done" ? 1 : 0;
    const bDone = b.status === "done" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    const aTime = a.dueAt ? new Date(a.dueAt).getTime() : Infinity;
    const bTime = b.dueAt ? new Date(b.dueAt).getTime() : Infinity;
    return aTime - bTime;
  });
}

function AllTab({
  commitments,
  onClose,
}: {
  commitments: Commitment[];
  onClose: (id: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "open" | "done">("all");
  const filtered = sortCommitments(
    commitments.filter((commitment) => {
      if (filter === "open") return commitment.status === "open";
      if (filter === "done") return commitment.status === "done";
      return true;
    }),
  );

  const chips: { key: typeof filter; label: string }[] = [
    { key: "all", label: "Sab" },
    { key: "open", label: "Baaki" },
    { key: "done", label: "Ho gaye" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <p className="label">Vaade</p>
        <h2 className="mt-1 font-display text-[22px] font-bold tracking-tight">
          Sab vaade
        </h2>
      </div>

      <div className="flex gap-1.5">
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setFilter(chip.key)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
              filter === chip.key
                ? "bg-ink text-paper"
                : "border border-line bg-paper text-clay hover:bg-cream"
            }`}
          >
            {chip.label}
            <span className="ml-1 opacity-60">
              {chip.key === "all"
                ? commitments.length
                : chip.key === "open"
                  ? commitments.filter((c) => c.status === "open").length
                  : commitments.filter((c) => c.status === "done").length}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((commitment) => (
          <CommitmentCard
            key={commitment.id}
            commitment={commitment}
            onClose={onClose}
          />
        ))}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line p-6 text-center">
            <p className="text-[12px] font-semibold text-clay">
              Yahan kuch nahi.
            </p>
            <p className="mt-1 text-[10px] text-clay/80">
              Mic dabakar naya vaada banayein.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="toast-in fixed bottom-5 left-1/2 z-[60] w-[min(90vw,360px)] -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-center text-[11px] font-medium text-paper shadow-lift">
      {message}
    </div>
  );
}

export default function AppShell({ initial }: { initial: AppState }) {
  const [state, setState] = useState<AppState>(initial);
  const [tab, setTab] = useState<Tab>("aaj");
  const [captureOpen, setCaptureOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [panelsVersion, setPanelsVersion] = useState(0);

  const openSorted = useMemo(
    () =>
      sortCommitments(
        state.commitments.filter((commitment) => commitment.status === "open"),
      ),
    [state.commitments],
  );

  const doneCount = state.commitments.filter(
    (commitment) => commitment.status === "done",
  ).length;
  const lowCount = state.stock.filter(
    (item) => item.qty <= item.reorderPoint,
  ).length;

  function showToast(message: string) {
    setToast(message);
  }

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  async function refresh() {
    try {
      const response = await fetch("/api/state", { cache: "no-store" });
      if (response.ok) setState((await response.json()) as AppState);
    } catch {
      // keep last state
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const google = params.get("google");
    if (google === "connected") showToast("Google connect ho gaya.");
    else if (google === "missing") showToast("Google keys set nahi hain.");
    else if (google === "error") showToast("Google connect fail hua.");
    else if (google === "state") showToast("Google state mismatch — phir try karein.");

    const demo = new URLSearchParams(window.location.search);
    if (demo.get("capture") === "1") setCaptureOpen(true);
    if (demo.get("tab") === "stock") setTab("stock");
    if (demo.get("tab") === "vaade") setTab("vaade");
    if (google) window.history.replaceState({}, "", "/");

    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      showToast(text);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hi-IN";
    utterance.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    showToast(text);
  }

  async function handleClose(id: string) {
    try {
      const response = await fetch(`/api/commitments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "done" }),
      });
      if (!response.ok) {
        showToast("Update nahi hua. Phir try karein.");
        return;
      }
      await refresh();
      setPanelsVersion((value) => value + 1);
      showToast("Ho gaya — vaada band.");
    } catch {
      showToast("Network issue. Phir try karein.");
    }
  }

  function handleSpecial(parsed: Parsed) {
    if (parsed.intent === "query") {
      const nearest = openSorted.slice(0, 3);
      const text =
        nearest.length === 0
          ? "Aaj koi vaada pending nahi hai."
          : `Aaj ${openSorted.length} vaade hain. ${nearest
              .map(
                (commitment) =>
                  `${commitment.personName} ka ${commitment.item}${
                    commitment.dueAt ? ` ${humanDue(commitment.dueAt)}` : ""
                  }`,
              )
              .join(". ")}.`;
      speak(text);
      setCaptureOpen(false);
      return;
    }

    if (parsed.intent === "close") {
      const next = openSorted[0];
      if (next) void handleClose(next.id);
      else showToast("Koi pending vaada nahi.");
      setCaptureOpen(false);
    }
  }

  async function handleCreated(result: any) {
    setCaptureOpen(false);
    await refresh();
    setPanelsVersion((value) => value + 1);
    const googleKind = result?.google?.kind;
    if (googleKind === "failed") {
      showToast("Local save hua — Google sync fail.");
    } else if (googleKind === "task" || googleKind === "event") {
      showToast("Google mein bhi save ho gaya.");
    } else {
      showToast("Vaada save ho gaya.");
    }
  }

  async function handleStockCreated() {
    await refresh();
    setPanelsVersion((value) => value + 1);
  }

  const todayCount = openSorted.filter(
    (commitment) =>
      commitment.dueAt &&
      (relativeDay(commitment.dueAt) === "aaj" ||
        isOverdue(commitment.dueAt)),
  ).length;

  return (
    <div className="min-h-screen w-full px-3 py-3 sm:px-5 lg:px-8 lg:py-6">
      <div className="mx-auto flex w-full min-w-0 max-w-[1240px] flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start xl:grid-cols-[440px_320px_320px]">
        <section className="relative mx-auto flex min-h-[calc(100vh-1.5rem)] w-full min-w-0 max-w-[460px] flex-col overflow-hidden rounded-[30px] border border-line bg-paper shadow-lift lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:min-h-0 lg:max-w-none">
          <header className="flex items-center justify-between gap-3 border-b border-line/80 px-4 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-paper">
                <span className="font-display text-[19px] leading-none">M</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-[18px] font-bold tracking-tight">
                    Munshi
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                      state.google.connected
                        ? "bg-leaf/10 text-leaf"
                        : "bg-saffron/10 text-saffron"
                    }`}
                  >
                    <span
                      className={`h-1 w-1 rounded-full ${
                        state.google.connected ? "bg-leaf" : "bg-saffron"
                      }`}
                    />
                    {state.google.connected ? "Live" : "Demo"}
                  </span>
                </div>
                <p className="text-[10px] text-clay">vaade yaad rehte hain</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="icon-btn"
              aria-label="Settings"
            >
              <SettingsIcon size={18} />
            </button>
          </header>

          <main className="no-scrollbar min-w-0 flex-1 overflow-y-auto px-4 pb-3 pt-4">
            {tab === "aaj" ? (
              <div className="soft-in space-y-4">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="label">Aaj</p>
                    <h2 className="mt-1 font-display text-[22px] font-bold leading-tight tracking-tight">
                      {dateLabel()}
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="text-[24px] font-bold leading-none">
                      {openSorted.length}
                    </p>
                    <p className="text-[10px] text-clay">vaade baaki</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-saffron/20 bg-saffron/[0.06] p-3.5">
                  <div className="flex items-start gap-2.5">
                    <SparkIcon
                      size={16}
                      className="mt-0.5 shrink-0 text-saffron"
                    />
                    <div>
                      <p className="text-[13px] font-semibold">
                        Bolkar vaada likhein
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-clay">
                        “Sharma ji ko kal shaam 5 baje 2 kilo besan bhejna
                        hai.”
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <p className="label">Sabse pehle</p>
                  <button
                    type="button"
                    onClick={() => setTab("vaade")}
                    className="text-[10px] font-semibold text-saffron"
                  >
                    Sab dekhein
                  </button>
                </div>

                <div className="space-y-2">
                  {openSorted.slice(0, 4).map((commitment) => (
                    <CommitmentCard
                      key={commitment.id}
                      commitment={commitment}
                      onClose={handleClose}
                    />
                  ))}
                  {openSorted.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-line p-6 text-center">
                      <p className="text-[12px] font-semibold text-clay">
                        Sab yaad hai.
                      </p>
                      <p className="mt-1 text-[10px] text-clay/80">
                        Mic dabakar naya vaada banayein.
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-line bg-cream/40 p-2.5 text-center">
                    <p className="text-[16px] font-bold">{todayCount}</p>
                    <p className="text-[9px] text-clay">aaj / late</p>
                  </div>
                  <div className="rounded-xl border border-line bg-cream/40 p-2.5 text-center">
                    <p className="text-[16px] font-bold">{doneCount}</p>
                    <p className="text-[9px] text-clay">ho gaye</p>
                  </div>
                  <div className="rounded-xl border border-line bg-cream/40 p-2.5 text-center">
                    <p className="text-[16px] font-bold">{lowCount}</p>
                    <p className="text-[9px] text-clay">stock low</p>
                  </div>
                </div>
              </div>
            ) : null}

            {tab === "vaade" ? (
              <AllTab commitments={state.commitments} onClose={handleClose} />
            ) : null}

            {tab === "stock" ? (
              <StockPanel
                stock={state.stock}
                onCreated={handleStockCreated}
                onToast={showToast}
              />
            ) : null}
          </main>

          <div className="border-t border-line/70 bg-gradient-to-t from-paper via-paper to-paper/80 px-4 pb-2 pt-3">
            <button
              type="button"
              onClick={() => setCaptureOpen(true)}
              className="group flex w-full items-center gap-3 rounded-2xl border border-saffron/25 bg-saffron/[0.06] p-2.5 text-left transition hover:bg-saffron/10"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-saffron text-white shadow-card transition group-active:scale-95">
                <MicIcon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-semibold">
                  Bolkar vaada likhein
                </span>
                <span className="block text-[10px] text-clay">
                  5 second · Hinglish
                </span>
              </span>
              <span className="rounded-full bg-paper px-2 py-1 text-[9px] font-semibold text-saffron ring-1 ring-saffron/20">
                Mic
              </span>
            </button>
          </div>

          <nav className="grid grid-cols-3 border-t border-line/80 bg-paper/95 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur">
            {[
              { key: "aaj" as Tab, label: "Aaj", icon: SparkIcon, badge: 0 },
              {
                key: "vaade" as Tab,
                label: "Vaade",
                icon: ListIcon,
                badge: openSorted.length,
              },
              {
                key: "stock" as Tab,
                label: "Stock",
                icon: BoxIcon,
                badge: lowCount,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`relative flex flex-col items-center gap-1 rounded-xl py-1.5 text-[9px] font-semibold transition ${
                    active ? "text-saffron" : "text-clay hover:text-ink"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                  {item.badge > 0 ? (
                    <span className="absolute right-[22%] top-0 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-saffron px-1 text-[8px] font-bold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </section>

        <div className="flex flex-col gap-4 xl:contents">
          <GooglePanel
            state={state}
            version={panelsVersion}
            onConnect={() => {
              window.location.href = "/api/auth/google";
            }}
          />
          <WhatsAppPanel messages={state.messages} />
        </div>
      </div>

      {captureOpen ? (
        <CaptureSheet
          pending={null}
          googleConnected={state.google.connected}
          onClose={() => setCaptureOpen(false)}
          onCreated={handleCreated}
          onSpecial={handleSpecial}
        />
      ) : null}

      {settingsOpen ? (
        <SettingsSheet
          state={state}
          onClose={() => setSettingsOpen(false)}
          onConnect={() => {
            window.location.href = "/api/auth/google";
          }}
          onDisconnect={async () => {
            await fetch("/api/auth/google/disconnect", { method: "POST" });
            await refresh();
            setPanelsVersion((value) => value + 1);
            showToast("Google disconnect ho gaya.");
          }}
          onRefresh={refresh}
        />
      ) : null}

      {toast ? <Toast message={toast} /> : null}
    </div>
  );
}
