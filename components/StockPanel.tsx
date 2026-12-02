"use client";

import { useState } from "react";
import type { StockItem } from "@/lib/types";
import {
  AlertIcon,
  ArrowRightIcon,
  BoxIcon,
  CheckIcon,
  LinkIcon,
} from "./icons";

export default function StockPanel({
  stock,
  onCreated,
  onToast,
}: {
  stock: StockItem[];
  onCreated: () => void;
  onToast: (message: string) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const low = stock.filter((item) => item.qty <= item.reorderPoint);

  async function createPromise(sku: string) {
    setBusy(sku);
    try {
      const response = await fetch("/api/stock/low", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku }),
      });
      const data = await response.json();
      if (!response.ok) {
        onToast(data.error ?? "Stock signal fail hua.");
        return;
      }
      onCreated();
      if (data.google?.error) {
        onToast("Local vaade bane — Google sync fail.");
      } else if (data.google?.connected) {
        onToast("Do vaade bane — Google mein bhi.");
      } else {
        onToast("Do vaade bane — restock + customer promise.");
      }
    } catch {
      onToast("Network issue. Phir try karein.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="label">Stock</p>
          <h2 className="mt-1 font-display text-[22px] font-bold tracking-tight">
            Dukaan ka stock
          </h2>
        </div>
        <span
          className={`chip ${
            low.length
              ? "border-saffron/20 bg-saffron/[0.06] text-saffron"
              : "border-leaf/20 bg-leaf/[0.06] text-leaf"
          }`}
        >
          {low.length ? `${low.length} low` : "sab theek"}
        </span>
      </div>

      {low.length ? (
        <div className="rounded-2xl border border-saffron/20 bg-saffron/[0.06] p-3.5">
          <div className="flex items-start gap-2.5">
            <AlertIcon size={16} className="mt-0.5 shrink-0 text-saffron" />
            <div>
              <p className="text-[13px] font-semibold text-ink">
                Stock low hai
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-clay">
                Restock task aur customer promise ek saath banayein — taaki
                vaada na toote.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        {stock.map((item) => {
          const isLow = item.qty <= item.reorderPoint;
          const width = Math.min(
            100,
            Math.round((item.qty / item.reorderPoint) * 100),
          );
          return (
            <div
              key={item.sku}
              className={`card p-3.5 ${
                isLow ? "border-saffron/25" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    isLow
                      ? "bg-saffron/10 text-saffron"
                      : "bg-leaf/10 text-leaf"
                  }`}
                >
                  {isLow ? <AlertIcon size={16} /> : <BoxIcon size={16} />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[13px] font-semibold">{item.name}</p>
                    <p
                      className={`text-[10px] font-semibold ${
                        isLow ? "text-saffron" : "text-leaf"
                      }`}
                    >
                      {item.qty} {item.unit}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[10px] text-clay">
                    Reorder {item.reorderPoint} {item.unit} · {item.supplier}
                  </p>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream">
                    <div
                      className={`h-full rounded-full ${
                        isLow ? "bg-saffron" : "bg-leaf"
                      }`}
                      style={{ width: `${Math.max(6, width)}%` }}
                    />
                  </div>

                  {isLow ? (
                    <button
                      type="button"
                      onClick={() => void createPromise(item.sku)}
                      disabled={busy === item.sku}
                      className="btn-saffron mt-2.5 w-full py-2 text-[11px]"
                    >
                      {busy === item.sku ? (
                        <>
                          <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          Ban raha hai...
                        </>
                      ) : (
                        <>
                          Order + promise banayein
                          <ArrowRightIcon size={13} />
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="mt-2.5 flex items-center gap-1.5 text-[10px] font-medium text-leaf">
                      <CheckIcon size={12} />
                      Stock theek hai
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-dashed border-line p-3">
        <div className="flex items-start gap-2">
          <LinkIcon size={13} className="mt-0.5 shrink-0 text-clay" />
          <p className="text-[10px] leading-relaxed text-clay">
            Yeh wahi signal hai jo Tally, Zoho ya Google Sheet webhook bhej
            sakta hai:{" "}
            <span className="font-mono text-[9px] text-ink">
              POST /api/hooks/stock-low
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
