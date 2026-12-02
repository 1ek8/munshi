export const IST = "Asia/Kolkata";

const pad = (n: number) => String(n).padStart(2, "0");

export function istDateString(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addDaysToDateString(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function istDateAt(dayOffset: number, hour: number, minute = 0): string {
  const today = istDateString();
  const dateStr = addDaysToDateString(today, dayOffset);
  return new Date(
    `${dateStr}T${pad(hour)}:${pad(minute)}:00+05:30`,
  ).toISOString();
}

export function addDaysToISO(iso: string, days: number): string {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

export function setISTTime(iso: string, hour: number, minute = 0): string {
  const dateStr = istDateString(new Date(iso));
  return new Date(
    `${dateStr}T${pad(hour)}:${pad(minute)}:00+05:30`,
  ).toISOString();
}

export function getISTTimeParts(iso: string): { hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 10);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return { hour, minute };
}

export function formatIST(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

export function formatISTTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

export function relativeDay(iso: string): string {
  const target = istDateString(new Date(iso));
  const today = istDateString();
  const tomorrow = addDaysToDateString(today, 1);
  const parso = addDaysToDateString(today, 2);
  if (target === today) return "aaj";
  if (target === tomorrow) return "kal";
  if (target === parso) return "parso";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

export function weekdayOffset(target: number): number {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: IST,
    weekday: "short",
  }).format(new Date());
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const today = map[weekday] ?? 0;
  const diff = (target - today + 7) % 7;
  return diff === 0 ? 7 : diff;
}

export function nextWeekdayISO(
  target: number,
  hour: number,
  minute = 0,
): string {
  return istDateAt(weekdayOffset(target), hour, minute);
}

export function isOverdue(iso: string | undefined): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() < Date.now();
}

export function humanDue(iso?: string): string {
  if (!iso) return "Bina tareekh";
  return `${relativeDay(iso)}, ${formatISTTime(iso)}`;
}
