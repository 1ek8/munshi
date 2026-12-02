import type { Parsed, Person } from "./types";
import {
  getISTTimeParts,
  istDateAt,
  nextWeekdayISO,
  setISTTime,
} from "./dates";

const NUMBER_WORDS: Record<string, number> = {
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  chaar: 4,
  panch: 5,
  paanch: 5,
  chhe: 6,
  chah: 6,
  che: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  bees: 20,
  pachaas: 50,
  pacchas: 50,
};

const ITEMS: { name: string; aliases: string[] }[] = [
  { name: "Besan", aliases: ["besan", "gram flour"] },
  { name: "Sugar", aliases: ["sugar", "cheeni", "chini", "shakar"] },
  { name: "Atta", aliases: ["atta", "aata", "flour"] },
  { name: "Doodh", aliases: ["doodh", "milk"] },
  { name: "Chai patti", aliases: ["chai patti", "chai", "tea", "patti"] },
  { name: "Oil", aliases: ["oil", "tel"] },
];

const WEEKDAYS: Record<string, number> = {
  ravivar: 0,
  somvar: 1,
  mangalvar: 2,
  budhvar: 3,
  guruvar: 4,
  shukravar: 5,
  shanivar: 6,
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;]/g, " ")
    .replace(/\bcal\b/g, "kal")
    .replace(/\bsham\b/g, "shaam")
    .replace(/\bsubha\b/g, "subah")
    .replace(/\bsubah\b/g, "subah")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeUnit(unit: string): string {
  if (["kilo", "kilos", "kg"].includes(unit)) return "kg";
  if (["litre", "litres", "ltr", "l"].includes(unit)) return "L";
  if (["packet", "packets"].includes(unit)) return "packet";
  return "pc";
}

function findPerson(people: Person[], text: string): Person | undefined {
  const sorted = [...people].sort((a, b) => {
    const aLen = Math.max(...[a.name, ...a.aliases].map((x) => x.length));
    const bLen = Math.max(...[b.name, ...b.aliases].map((x) => x.length));
    return bLen - aLen;
  });
  return sorted.find((p) =>
    [p.name, ...p.aliases].some((alias) =>
      text.includes(alias.toLowerCase()),
    ),
  );
}

function findItem(text: string): { name: string } | undefined {
  return ITEMS.find((item) =>
    item.aliases.some((alias) => text.includes(alias)),
  );
}

function parseQty(text: string): { qty?: number; unit?: string } {
  const digit = text.match(
    /(\d+(?:\.\d+)?)\s*(kilo|kilos|kg|litre|litres|ltr|l|packet|packets|pcs|piece|pieces)\b/,
  );
  if (digit) {
    return { qty: parseFloat(digit[1]), unit: normalizeUnit(digit[2]) };
  }
  const word = text.match(
    /\b(ek|do|teen|char|chaar|panch|paanch|chhe|chah|che|saat|aath|nau|das)\s+(kilo|kilos|kg|litre|litres|ltr|l|packet|packets|pcs|piece|pieces)\b/,
  );
  if (word) {
    return { qty: NUMBER_WORDS[word[1]], unit: normalizeUnit(word[2]) };
  }
  return {};
}

function parseAmount(text: string): number | undefined {
  const thousand = text.match(
    /(\d+(?:\.\d+)?)\s*(k|hazaar|hazar|thousand)\b/,
  );
  if (thousand) return parseFloat(thousand[1]) * 1000;

  const wordThousand = text.match(
    /\b(ek|do|teen|char|chaar|panch|paanch|chhe|chah|saat|aath|nau|das)\s+(hazaar|hazar|sau)\b/,
  );
  if (wordThousand) {
    return (
      NUMBER_WORDS[wordThousand[1]] *
      (wordThousand[2] === "sau" ? 100 : 1000)
    );
  }

  const marked = text.match(/(?:₹|rs\.?|rupees?)\s*(\d{3,6})\b/);
  if (marked) return parseInt(marked[1], 10);

  const plain = text.match(/\b(\d{3,6})\b/);
  if (plain) return parseInt(plain[1], 10);

  return undefined;
}

function currentISTHour(): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hour12: false,
    }).format(new Date()),
  );
}

function parseDue(
  text: string,
  intent: "task" | "event" | "payment",
): string | undefined {
  let dayOffset: number | null = null;
  let weekday: number | null = null;

  if (/\bparso\b/.test(text)) dayOffset = 2;
  else if (/\bkal\b/.test(text)) dayOffset = 1;
  else if (/\baaj\b/.test(text)) dayOffset = 0;
  else {
    const day = text.match(
      /\b(ravivar|somvar|mangalvar|budhvar|guruvar|shukravar|shanivar|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/,
    );
    if (day) weekday = WEEKDAYS[day[1]];
  }

  let hour: number | null = null;
  let minute = 0;

  const withColon = text.match(/\b(\d{1,2}):(\d{2})\b/);
  if (withColon) {
    hour = parseInt(withColon[1], 10);
    minute = parseInt(withColon[2], 10);
  } else {
    const baje = text.match(/\b(\d{1,2})\s*(baje|bje)\b/);
    if (baje) hour = parseInt(baje[1], 10);
  }

  const shaam = /\bshaam\b/.test(text);
  const subah = /\bsubah\b/.test(text);
  const dopahar = /\bdopahar\b/.test(text);
  const raat = /\braat\b/.test(text);

  if (hour !== null) {
    if ((shaam || dopahar || raat) && hour < 12) hour += 12;
    if (subah && hour === 12) hour = 0;
  }

  const explicitTime =
    hour !== null || shaam || subah || dopahar || raat;

  if (hour === null) {
    if (shaam) hour = 17;
    else if (subah) hour = 9;
    else if (dopahar) hour = 14;
    else if (raat) hour = 20;
    else hour = dayOffset === 0 ? 18 : intent === "payment" ? 11 : 10;
  }

  if (weekday !== null) {
    return nextWeekdayISO(weekday, hour, minute);
  }
  if (dayOffset !== null) {
    let due = istDateAt(dayOffset, hour, minute);
    if (
      dayOffset === 0 &&
      !explicitTime &&
      new Date(due).getTime() <= Date.now()
    ) {
      due =
        currentISTHour() < 23
          ? istDateAt(0, 23, 59)
          : istDateAt(1, 10, 0);
    }
    return due;
  }
  if (explicitTime) {
    return istDateAt(0, hour, minute);
  }
  return undefined;
}

function fallbackName(text: string): string | undefined {
  const match = text.match(/\b([a-z]+)\s+(?:ji|ko|se)\b/);
  if (!match) return undefined;
  const name = match[1];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function parseTranscript(
  transcript: string,
  people: Person[],
): Parsed {
  const raw = transcript.trim();
  const text = normalize(raw);
  const person = findPerson(people, text);
  const item = findItem(text);
  const { qty, unit } = parseQty(text);
  const amount = parseAmount(text);

  const isQuery = /(kya pending|aaj kya|kya hai|batao|schedule|pending|list)/.test(
    text,
  );
  const isClose = /(ho gaya|hogaya|done|kar diya|complete|nikal diya)/.test(
    text,
  );
  const isPayment =
    amount !== undefined &&
    /(lena|leni|payment|paisa|hisaab|udhaar|baaki|dena hai|diya)/.test(text);
  const isEvent =
    /(appointment|meeting|doctor|baje|bje|shaam|subah|dopahar|raat|:)/.test(
      text,
    );

  let intent: Parsed["intent"] = "task";
  if (isQuery) intent = "query";
  else if (isClose) intent = "close";
  else if (isPayment) intent = "payment";
  else if (isEvent) intent = "event";

  const kind =
    intent === "payment" ? "payment" : intent === "event" ? "event" : "task";

  const dueAt =
    intent === "query" || intent === "close"
      ? undefined
      : parseDue(text, kind);

  const personName = person?.name ?? fallbackName(text);
  const itemName =
    item?.name ?? (intent === "payment" ? "Payment" : undefined);

  const missing: string[] = [];
  if (intent !== "query" && intent !== "close") {
    if (!personName) missing.push("person");
    if (!itemName) missing.push("item");
    if (kind !== "task" && !dueAt) missing.push("time");
  }

  let confidence = 0.38;
  if (personName) confidence += 0.2;
  if (itemName) confidence += 0.2;
  if (dueAt) confidence += 0.14;
  if (qty || amount) confidence += 0.05;
  if (intent === "query" || intent === "close") confidence = 0.96;
  confidence = Math.min(0.98, Math.round(confidence * 100) / 100);

  return {
    intent,
    kind,
    personName,
    personId: person?.id,
    item: itemName,
    qty,
    unit,
    amount,
    dueAt,
    confidence,
    missing,
    raw,
    note: "Voice se banaya",
  };
}

function shiftToDay(parsed: Parsed, offset: number): string {
  const source = parsed.dueAt ?? istDateAt(0, 10, 0);
  const { hour, minute } = getISTTimeParts(source);
  return istDateAt(offset, hour, minute);
}

export function applyCorrection(parsed: Parsed, transcript: string): Parsed {
  const text = normalize(transcript);
  const next: Parsed = { ...parsed, raw: `${parsed.raw} | ${transcript}` };
  let changed = false;

  if (/\bparso\b/.test(text)) {
    next.dueAt = shiftToDay(parsed, 2);
    changed = true;
  } else if (/\bkal\b/.test(text)) {
    next.dueAt = shiftToDay(parsed, 1);
    changed = true;
  } else if (/\baaj\b/.test(text)) {
    next.dueAt = shiftToDay(parsed, 0);
    changed = true;
  }

  const withColon = text.match(/\b(\d{1,2}):(\d{2})\b/);
  const baje = text.match(/\b(\d{1,2})\s*(baje|bje)\b/);
  if (withColon || baje) {
    let hour = parseInt((withColon ?? baje)![1], 10);
    const minute = withColon ? parseInt(withColon[2], 10) : 0;
    const source = next.dueAt ?? istDateAt(0, 10, 0);
    const existing = getISTTimeParts(source).hour;
    if (
      hour < 12 &&
      (/\bshaam\b/.test(text) ||
        /\bdopahar\b/.test(text) ||
        /\braat\b/.test(text) ||
        existing >= 12)
    ) {
      hour += 12;
    }
    next.dueAt = setISTTime(source, hour, minute);
    changed = true;
  } else if (/\bshaam\b/.test(text)) {
    next.dueAt = setISTTime(next.dueAt ?? istDateAt(0, 17, 0), 17, 0);
    changed = true;
  } else if (/\bsubah\b/.test(text)) {
    next.dueAt = setISTTime(next.dueAt ?? istDateAt(0, 9, 0), 9, 0);
    changed = true;
  }

  const qty = parseQty(text);
  if (qty.qty) {
    next.qty = qty.qty;
    next.unit = qty.unit;
    changed = true;
  }

  if (changed) {
    next.confidence = 0.94;
    next.missing = [];
  }

  return next;
}
