"use client";

import { useEffect, useState } from "react";
import type { AppState } from "@/lib/types";
import { formatISTTime, relativeDay } from "@/lib/dates";
import {
  AlertIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  GoogleIcon,
  RefreshIcon,
} from "./icons";

type TaskRow = {
  id: string;
  title: string;
  due?: string;
  status?: string;
  notes?: string;
};

type EventRow = {
  id: string;
  summary: string;
  start?: { dateTime?: string; date?: string };
};

type PanelData = {
  connected: boolean;
  configured: boolean;
  email?: string;
  tasks: TaskRow[];
  events: EventRow[];
  error?: string;
};

export default function GooglePanel({
  state,
  version,
  onConnect,
}: {
  state: AppState;
  version: number;
  onConnect: () => void;
}) {
  const [data, setData] = useState<PanelData | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/google/panels", {
        cache: "no-store",
      });
      setData((await response.json()) as PanelData);
    } catch {
      setData({
        connected: false,
        configured: state.google.configured,
        tasks: [],
        events: [],
        error: "Google se connect nahi ho paya.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  const mirror = state.commitments
    .filter((commitment) => commitment.status === "open")
    .slice(0, 4);

  return (
    <aside className="card flex min-w-0 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-line/80 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink ring-1 ring-line">
            <GoogleIcon size={16} />
          </span>
          <div>
            <p className="text-[13px] font-bold leading-none">Google</p>
            <p className="mt-1 text-[10px] text-clay">
              Tasks + Calendar
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              data?.connected ? "bg-leaf" : "bg-saffron"
            }`}
          />
          <span className="text-[10px] font-medium text-clay">
            {data?.connected ? "live" : "demo"}
          </span>
          <button
            type="button"
            onClick={() => void load()}
            className="icon-btn h-7 w-7"
            aria-label="Google refresh"
          >
            <RefreshIcon size={13} />
          </button>
        </div>
      </div>

      <div className="p-4">
        {loading ? (
          <div className="space-y-2.5">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-9 animate-pulse rounded-lg bg-cream"
              />
            ))}
          </div>
        ) : data?.connected ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-leaf/15 bg-leaf/[0.05] px-3 py-2.5">
              <p className="text-[11px] font-semibold text-leaf">
                Google connected
              </p>
              <p className="mt-0.5 truncate text-[10px] text-clay">
                {data.email ?? "Tasks + Calendar live"}
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="label">Tasks</p>
                <span className="text-[10px] text-clay">
                  {data.tasks.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {data.tasks.slice(0, 4).map((task) => (
                  <div key={task.id} className="flex items-start gap-2">
                    <CheckCircleIcon
                      size={14}
                      className="mt-0.5 shrink-0 text-leaf"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium">
                        {task.title}
                      </p>
                      <p className="text-[10px] text-clay">
                        {task.due ? relativeDay(task.due) : "no date"}
                      </p>
                    </div>
                  </div>
                ))}
                {data.tasks.length === 0 ? (
                  <p className="text-[11px] text-clay">Koi task nahi.</p>
                ) : null}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="label">Calendar</p>
                <span className="text-[10px] text-clay">
                  {data.events.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {data.events.slice(0, 3).map((event) => (
                  <div key={event.id} className="flex items-start gap-2">
                    <CalendarIcon
                      size={14}
                      className="mt-0.5 shrink-0 text-saffron"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium">
                        {event.summary}
                      </p>
                      <p className="text-[10px] text-clay">
                        {event.start?.dateTime
                          ? `${relativeDay(event.start.dateTime)} · ${formatISTTime(
                              event.start.dateTime,
                            )}`
                          : event.start?.date ?? "—"}
                      </p>
                    </div>
                  </div>
                ))}
                {data.events.length === 0 ? (
                  <p className="text-[11px] text-clay">Koi event nahi.</p>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {data?.error ? (
              <div className="flex items-start gap-2 rounded-xl border border-saffron/20 bg-saffron/[0.06] p-2.5 text-[10px] leading-relaxed text-saffron-dark">
                <AlertIcon size={12} className="mt-0.5 shrink-0" />
                {data.error}
              </div>
            ) : null}

            <div className="rounded-xl border border-line bg-cream/50 p-3">
              <p className="text-[11px] font-semibold">
                {data?.configured
                  ? "Google connect karein"
                  : "Google keys set nahi hain"}
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-clay">
                {data?.configured
                  ? "Tasks aur Calendar dono live sync honge."
                  : "Abhi demo mirror chal raha hai. Same UI live data ke saath."}
              </p>
              {data?.configured ? (
                <button
                  type="button"
                  onClick={onConnect}
                  className="btn-primary mt-2.5 w-full py-2 text-[11px]"
                >
                  Connect Google
                  <ArrowRightIcon size={13} />
                </button>
              ) : null}
            </div>

            <div>
              <p className="label mb-2">Demo mirror</p>
              <div className="space-y-1.5">
                {mirror.map((commitment) => (
                  <div key={commitment.id} className="flex items-start gap-2">
                    <CheckCircleIcon
                      size={14}
                      className="mt-0.5 shrink-0 text-clay"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium">
                        {commitment.personName} — {commitment.item}
                      </p>
                      <p className="text-[10px] text-clay">
                        {commitment.dueAt
                          ? relativeDay(commitment.dueAt)
                          : "no date"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto border-t border-line/80 px-4 py-2.5">
        <p className="text-[9px] leading-relaxed text-clay">
          {data?.connected
            ? "Live Google Tasks + Calendar data."
            : "Demo mirror — connect Google for live writes."}
        </p>
      </div>
    </aside>
  );
}
