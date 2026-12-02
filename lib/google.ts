import fs from "node:fs";
import path from "node:path";
import type { GoogleStatus } from "./types";

type Tokens = {
  access_token: string;
  refresh_token?: string;
  expiry_date?: number;
  scope?: string;
  token_type?: string;
  email?: string;
};

function dataDir(): string {
  const configured = process.env.DATA_DIR;
  if (!configured) return path.join(process.cwd(), "data");
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

const TOKENS_PATH = path.join(dataDir(), "google-tokens.json");

const SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/tasks",
  "https://www.googleapis.com/auth/calendar.events",
].join(" ");

export function isGoogleConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );
}

function loadTokens(): Tokens | null {
  try {
    if (!fs.existsSync(TOKENS_PATH)) return null;
    return JSON.parse(fs.readFileSync(TOKENS_PATH, "utf8")) as Tokens;
  } catch {
    return null;
  }
}

function saveTokens(tokens: Tokens) {
  fs.mkdirSync(path.dirname(TOKENS_PATH), { recursive: true });
  fs.writeFileSync(TOKENS_PATH, JSON.stringify(tokens, null, 2), "utf8");
}

export function getGoogleStatus(): GoogleStatus {
  const configured = isGoogleConfigured();
  const tokens = loadTokens();
  return {
    configured,
    connected: Boolean(tokens?.access_token || tokens?.refresh_token),
    email: tokens?.email,
  };
}

export function getGoogleEmail(): string | undefined {
  return loadTokens()?.email;
}

export function getRedirectUri(): string {
  return (
    process.env.GOOGLE_REDIRECT_URI ||
    `${process.env.APP_URL || "http://localhost:3000"}/api/auth/google/callback`
  );
}

export function getAuthUrl(state: string): string {
  if (!isGoogleConfigured()) {
    throw new Error("Google keys are not set");
  }
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    redirect_uri: getRedirectUri(),
    response_type: "code",
    scope: SCOPES,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeCode(code: string): Promise<Tokens> {
  if (!isGoogleConfigured()) throw new Error("Google keys are not set");
  const body = new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
    redirect_uri: getRedirectUri(),
    grant_type: "authorization_code",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Token exchange failed: ${response.status} ${detail}`);
  }
  const json = (await response.json()) as Tokens;
  const tokens: Tokens = {
    ...json,
    expiry_date: json.expiry_date ?? Date.now() + (json as any).expires_in * 1000,
  };

  try {
    const profile = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${tokens.access_token}` } },
    );
    if (profile.ok) {
      const data = (await profile.json()) as { email?: string };
      tokens.email = data.email;
    }
  } catch {
    // email is nice-to-have, not required
  }

  saveTokens(tokens);
  return tokens;
}

export async function refreshAccessToken(): Promise<string> {
  const tokens = loadTokens();
  if (!tokens?.refresh_token) {
    throw new Error("Google is not connected");
  }
  const body = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
    refresh_token: tokens.refresh_token,
    grant_type: "refresh_token",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Token refresh failed: ${response.status} ${detail}`);
  }
  const json = (await response.json()) as Tokens;
  const next: Tokens = {
    ...tokens,
    ...json,
    refresh_token: tokens.refresh_token,
    expiry_date: Date.now() + (json as any).expires_in * 1000,
  };
  saveTokens(next);
  return next.access_token;
}

async function getAccessToken(): Promise<string> {
  const tokens = loadTokens();
  if (!tokens) throw new Error("Google is not connected");
  if (
    tokens.access_token &&
    tokens.expiry_date &&
    tokens.expiry_date > Date.now() + 60_000
  ) {
    return tokens.access_token;
  }
  return refreshAccessToken();
}

async function googleFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  let response = await fetch(url, { ...init, headers });
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    headers.set("Authorization", `Bearer ${refreshed}`);
    response = await fetch(url, { ...init, headers });
  }
  return response;
}

export type GoogleTask = {
  id: string;
  title: string;
  due?: string;
  status: string;
  notes?: string;
};

export async function createTask(input: {
  title: string;
  notes?: string;
  due?: string;
}): Promise<GoogleTask> {
  const response = await googleFetch(
    "https://tasks.googleapis.com/tasks/v1/lists/@default/tasks",
    {
      method: "POST",
      body: JSON.stringify({
        title: input.title,
        notes: input.notes,
        due: input.due ? new Date(input.due).toISOString() : undefined,
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`Tasks create failed: ${response.status}`);
  }
  return (await response.json()) as GoogleTask;
}

export async function listTasks(): Promise<GoogleTask[]> {
  const response = await googleFetch(
    "https://tasks.googleapis.com/tasks/v1/lists/@default/tasks?showCompleted=true&maxResults=20",
  );
  if (!response.ok) {
    throw new Error(`Tasks list failed: ${response.status}`);
  }
  const json = (await response.json()) as { items?: GoogleTask[] };
  return json.items ?? [];
}

export async function completeTask(taskId: string): Promise<void> {
  const response = await googleFetch(
    `https://tasks.googleapis.com/tasks/v1/lists/@default/tasks/${taskId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status: "completed" }),
    },
  );
  if (!response.ok) {
    throw new Error(`Tasks complete failed: ${response.status}`);
  }
}

export type GoogleEvent = {
  id: string;
  summary: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  description?: string;
};

export async function createEvent(input: {
  summary: string;
  description?: string;
  start: string;
  end?: string;
}): Promise<GoogleEvent> {
  const end =
    input.end ??
    new Date(new Date(input.start).getTime() + 30 * 60 * 1000).toISOString();
  const response = await googleFetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events",
    {
      method: "POST",
      body: JSON.stringify({
        summary: input.summary,
        description: input.description,
        start: { dateTime: input.start, timeZone: "Asia/Kolkata" },
        end: { dateTime: end, timeZone: "Asia/Kolkata" },
        reminders: {
          useDefault: false,
          overrides: [{ method: "popup", minutes: 30 }],
        },
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`Calendar create failed: ${response.status}`);
  }
  return (await response.json()) as GoogleEvent;
}

export async function listEvents(): Promise<GoogleEvent[]> {
  const timeMin = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const timeMax = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  const params = new URLSearchParams({
    timeMin,
    timeMax,
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "20",
  });
  const response = await googleFetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
  );
  if (!response.ok) {
    throw new Error(`Calendar list failed: ${response.status}`);
  }
  const json = (await response.json()) as { items?: GoogleEvent[] };
  return json.items ?? [];
}

export function disconnectGoogle(): void {
  try {
    if (fs.existsSync(TOKENS_PATH)) fs.unlinkSync(TOKENS_PATH);
  } catch {
    // ignore
  }
}
