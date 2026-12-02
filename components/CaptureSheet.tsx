"use client";

import { useEffect, useRef, useState } from "react";
import type { Parsed } from "@/lib/types";
import ConfirmCard from "./ConfirmCard";
import {
  AlertIcon,
  ArrowRightIcon,
  MicIcon,
  StopIcon,
  XIcon,
} from "./icons";

type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
};

function getRecognition(): (new () => RecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function errorCopy(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Mic permission band hai. Chrome settings mein mic allow karein.";
    case "no-speech":
      return "Kuch suna nahi. Thoda paas se phir bolein.";
    case "audio-capture":
      return "Mic nahi mila. Mic check karein.";
    case "network":
      return "Internet check karein — voice ke liye net chahiye.";
    case "aborted":
      return "";
    default:
      return "Awaaz samajh nahi aayi. Phir bolein.";
  }
}

export default function CaptureSheet({
  pending,
  googleConnected,
  onClose,
  onCreated,
  onSpecial,
}: {
  pending: Parsed | null;
  googleConnected: boolean;
  onClose: () => void;
  onCreated: (result: any) => void;
  onSpecial: (parsed: Parsed) => void;
}) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [supported, setSupported] = useState(true);
  const [showText, setShowText] = useState(false);

  const recRef = useRef<RecognitionLike | null>(null);
  const baseRef = useRef<Parsed | null>(pending);
  const abortedRef = useRef(false);
  const autoStarted = useRef(false);

  function stop() {
    abortedRef.current = true;
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
  }

  function close() {
    abortedRef.current = true;
    try {
      recRef.current?.abort();
    } catch {
      // ignore
    }
    onClose();
  }

  async function parse(text: string) {
    const clean = text.trim();
    if (!clean) {
      setError("Kuch suna nahi. Phir bolein.");
      return;
    }

    setParsing(true);
    setError("");

    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: clean,
          pending: baseRef.current ?? undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Samajh nahi paaye.");
        return;
      }

      const next = data.parsed as Parsed;
      setParsed(next);

      if (next.intent === "query" || next.intent === "close") {
        onSpecial(next);
      }
    } catch {
      setError("Network issue. Phir try karein.");
    } finally {
      setParsing(false);
    }
  }

  function start() {
    const Recognition = getRecognition();
    if (!Recognition) {
      setSupported(false);
      setShowText(true);
      setError("Is browser mein voice support nahi hai. Chrome use karein.");
      return;
    }

    abortedRef.current = false;
    setError("");
    setTranscript("");
    setInterim("");
    setParsed(null);

    const rec = new Recognition();
    rec.lang = "hi-IN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    let finalText = "";

    rec.onresult = (event: any) => {
      let live = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) {
          finalText += `${result[0].transcript} `;
        } else {
          live += result[0].transcript;
        }
      }
      setTranscript(finalText.trim());
      setInterim(live.trim());
    };

    rec.onerror = (event: any) => {
      const copy = errorCopy(event?.error ?? "");
      if (copy) setError(copy);
      setListening(false);
    };

    rec.onend = () => {
      setListening(false);
      setInterim("");
      const text = finalText.trim();
      if (abortedRef.current) return;
      if (!text) {
        setError("Kuch suna nahi. Phir bolein.");
        return;
      }
      setTranscript(text);
      void parse(text);
    };

    try {
      rec.start();
      recRef.current = rec;
      setListening(true);
    } catch {
      setSupported(false);
      setError("Mic start nahi hua. Chrome mein dobara try karein.");
    }
  }

  useEffect(() => {
    if (autoStarted.current) return;
    autoStarted.current = true;
    const timer = setTimeout(() => start(), 320);
    return () => {
      clearTimeout(timer);
      try {
        recRef.current?.abort();
      } catch {
        // ignore
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    if (!parsed) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/commitments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Save nahi hua.");
        return;
      }
      onCreated(data);
    } catch {
      setError("Save nahi hua. Network check karein.");
    } finally {
      setSaving(false);
    }
  }

  function edit() {
    if (parsed) baseRef.current = parsed;
    setParsed(null);
    setTranscript("");
    setInterim("");
    setError("");
    setTimeout(() => start(), 280);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="sheet-up w-full max-w-[460px] rounded-t-[30px] border border-line bg-paper p-5 shadow-lift sm:rounded-[30px]">
        <div className="flex items-center justify-between">
          <div>
            <p className="label">Voice</p>
            <h2 className="mt-1 text-[18px] font-bold tracking-tight">
              Bolkar likhein
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            className="icon-btn"
            aria-label="Band karein"
          >
            <XIcon size={18} />
          </button>
        </div>

        {pending ? (
          <div className="mt-3">
            <span className="chip border-saffron/20 bg-saffron/[0.06] text-saffron">
              Sudhaar mode
            </span>
          </div>
        ) : null}

        {parsed ? (
          <div className="mt-4">
            <ConfirmCard
              parsed={parsed}
              saving={saving}
              googleConnected={googleConnected}
              onSave={save}
              onEdit={edit}
              onCancel={close}
            />
          </div>
        ) : (
          <div className="mt-5">
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={listening ? stop : start}
                disabled={parsing}
                className={`relative flex h-20 w-20 items-center justify-center rounded-full bg-saffron text-white shadow-lift transition active:scale-95 disabled:opacity-60 ${
                  listening ? "animate-pulseMic" : ""
                }`}
                aria-label={listening ? "Rok dein" : "Sunna shuru karein"}
              >
                {listening ? <StopIcon size={26} /> : <MicIcon size={30} />}
              </button>

              <div className="mt-3 flex h-5 items-end gap-1">
                {listening
                  ? Array.from({ length: 9 }).map((_, index) => (
                      <span
                        key={index}
                        className="wave-bar w-1 rounded-full bg-saffron/70"
                        style={{
                          height: `${10 + ((index * 7) % 18)}px`,
                          animationDelay: `${index * 0.07}s`,
                        }}
                      />
                    ))
                  : null}
              </div>

              <p className="mt-1 text-[11px] font-medium text-clay">
                {listening
                  ? "Sun rahe hain..."
                  : parsing
                    ? "Samajh rahe hain..."
                    : "Mic dabayein aur bolna shuru karein"}
              </p>
            </div>

            <div className="mt-4 min-h-[74px] rounded-2xl border border-line bg-cream/50 p-3.5">
              {transcript || interim ? (
                <p className="text-[13px] leading-relaxed text-ink">
                  {transcript}
                  <span className="text-clay"> {interim}</span>
                </p>
              ) : (
                <p className="text-[12px] leading-relaxed text-clay">
                  Misal: “Sharma ji ko kal shaam 5 baje 2 kilo besan bhejna
                  hai.”
                </p>
              )}
            </div>

            {error ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-saffron/20 bg-saffron/[0.06] p-3 text-[11px] leading-relaxed text-saffron-dark">
                <AlertIcon size={14} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={listening ? stop : start}
                disabled={parsing}
                className="btn-saffron w-full"
              >
                {listening ? (
                  <>
                    <StopIcon size={15} />
                    Rok dein
                  </>
                ) : parsing ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Samajh rahe hain...
                  </>
                ) : (
                  <>
                    <MicIcon size={16} />
                    {transcript ? "Phir bolein" : "Sunna shuru karein"}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowText((value) => !value)}
                className="w-full text-center text-[11px] font-semibold text-clay underline-offset-2 hover:underline"
              >
                {showText ? "Voice par wapas" : "Type karein"}
              </button>
            </div>

            {showText || !supported ? (
              <div className="mt-3 rounded-2xl border border-line bg-paper p-3">
                <textarea
                  value={transcript}
                  onChange={(event) => setTranscript(event.target.value)}
                  rows={2}
                  placeholder="Yahan likhein..."
                  className="w-full resize-none bg-transparent text-[13px] leading-relaxed outline-none placeholder:text-clay/60"
                />
                <button
                  type="button"
                  onClick={() => void parse(transcript)}
                  disabled={parsing || !transcript.trim()}
                  className="btn-primary mt-2 w-full py-2.5 text-[12px]"
                >
                  Samajh lein
                  <ArrowRightIcon size={14} />
                </button>
              </div>
            ) : null}

            <p className="mt-4 text-center text-[10px] leading-relaxed text-clay">
              Voice-first. Type sirf fallback hai.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
