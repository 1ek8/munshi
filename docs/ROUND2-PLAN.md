# Round 2 Build & Submission Plan — Munshi

**Deadline:** 1 Dec 2026, 11:59 pm. One submission. Drafts auto-submit at the deadline.
**Goal:** Advance to Round 3 with a working, coherent, voice-first prototype.

---

## 0. Strategic read

- Round 2 is scored on a fixed rubric, **not against other teams**. The winning move is coherence: the app, repo, video, and deck must describe the same product.
- Round 1 is not scored. You can change ideas. **Munshi is still the right choice**: pressing problem, many users, voice-first, buildable in a day.
- The biggest risk is **not the idea**. It is a repo that does not start, a video that does not show live voice, or a deck that promises features the app does not have.
- **Build the keyless demo first.** Evaluators will not add keys. Real Google/Wispr/WhatsApp adapters are optional; the app must start and demo without them.
- The live link is a **small bonus**. Do not let deployment block the three required deliverables: GitHub, YouTube, deck.

---

## 1. Product roundup

**Munshi** is a voice-first commitment tracker for kirana and wholesale shopkeepers in India.

**The problem:** A shopkeeper makes dozens of small promises a day — "Sharma ji ka 2 kg besan kal shaam", "Ramesh se Friday ₹4,000 lena hai." These promises depend on stock and credit, and they live in memory, a notebook, and WhatsApp. Every day, at least one is missed or delayed, costing a sale and trust.

**The loop:**

1. Shopkeeper speaks a promise in Hinglish.
2. Munshi transcribes, extracts person, item, quantity, and due time.
3. Munshi confirms in Hinglish: "Sharma ji · 2 kg besan · kal 27 Nov, 5:00 pm. Sahi hai?"
4. Shopkeeper says "haan" or corrects ("nahi, parso").
5. Munshi writes undated items to Google Tasks, timed promises to Google Calendar, and sends a WhatsApp nudge to the shopkeeper and a polite update to the customer.
6. Shopkeeper says "done" or taps "Ho gaya"; the task closes.

**The stock-aware twist:** When stock runs low (from a Google Sheet or webhook), Munshi creates the restock task and the customer promise together, so the shop does not promise what it cannot deliver.

**The interface:** Three tabs — **Aaj** (today), **Vaade** (all promises), **Stock** (low-stock triggers). A large mic button. A confirmation card. A simulated WhatsApp panel. No typing required.

**The demo mode:** Without keys, the app runs in local mode: browser speech recognition, local JSON store, in-app Google Tasks/Calendar panels, in-app WhatsApp panel. With keys, the same code paths call Wispr, Google, and WhatsApp.

**What it is not:** A full inventory system, a GST billing app, a public API platform, or a generic task manager.

---

## 2. What the rules require — mapped

| Requirement | What to build | Pass condition |
|---|---|---|
| Public GitHub repo | Public repo named `munshi`, README, code | Anyone can open it |
| `docker-compose.yml` | One command starts the app | `docker compose up --build` works from a clean clone |
| Open a port | `ports: - "3000:3000"`; app listens on `0.0.0.0:3000` | Opening the port shows the app, not a default server page |
| No secret keys needed | Keyless demo mode; `process.env.X ?? ""`; no throws | `docker compose up` with no `.env` shows the main screen |
| `.env.example` | Placeholders for every optional key | File exists; app starts without `.env` |
| 300+ lines of own code | Parser, store, UI, stock logic, adapters | Evaluators can see meaningful custom code and commits |
| YouTube demo | 3 minutes or less, public/unlisted | Live voice interaction visible; link plays in incognito |
| Pitch deck PDF | Text-first, ≤30 pages, ≤10 MB | Covers problem/solution, users/market, dependencies/risks, GTM |
| Live link (optional) | Deploy the same Docker image | Public, no login, same prototype, stays reachable |
| Submit | One member, before 11:59 pm | Verification email received; fix and resubmit if bounced |

---

## 3. Scope: what is in, what is out

### P0 — must ship (the demo fails without these)

- Three tabs: Aaj, Vaade, Stock.
- Large mic button; browser speech recognition; live transcript.
- Rule-based Hinglish parser for the six demo utterances.
- Confirmation card with Haan / Badlo; one voice correction.
- Local JSON store; seed 5 people, 6 SKUs, 3 suppliers.
- Create task/event/payment commitments; show in Aaj/Vaade.
- Close a commitment ("Ho gaya").
- Simulated Google Tasks and Google Calendar panels.
- Simulated WhatsApp panel with shopkeeper + customer messages.
- Stock tab: low-stock trigger creates restock task + customer promise.
- Query "Aaj kya pending hai?" with spoken reply.
- Docker + `.env.example` + README.
- Keyless demo mode badges.

### P1 — add if time remains

- Real Wispr API adapter (`WISPR_API_KEY`).
- Real Google OAuth + Tasks/Calendar writes.
- Real WhatsApp Cloud API send.
- Live deployment.
- Voice correction for every field.
- Promise-kept score.

### P2 — cut without regret

- Multi-user auth.
- Full inventory management.
- Recurring tasks.
- Multi-language UI beyond Hindi/English.
- Analytics dashboard.
- Payments.
- Public API/MCP.

**Rule:** If a P1 feature risks the P0 demo, cut it. A working keyless prototype scores better than a broken "real" integration.

---

## 4. Architecture

### One process, one container

```
Browser (Next.js PWA)
  ├── Mic → Web Speech API (default) / Wispr adapter (if key)
  ├── UI: Aaj | Vaade | Stock | Capture sheet | Panels
  └── fetch → Next.js API routes
        ├── /api/parse        rule-based parser (+ LLM if key)
        ├── /api/commitments  create/list/close
        ├── /api/stock/low    restock task + customer promise
        └── /api/transcribe   Wispr adapter (optional)
              │
              ▼
        data/db.json (runtime, gitignored)
```

### Repo structure

```
munshi/
  app/
    layout.tsx
    page.tsx                 # main screen: Aaj
    globals.css
    api/
      state/route.ts
      parse/route.ts
      commitments/route.ts
      commitments/[id]/route.ts
      stock/low/route.ts
      transcribe/route.ts
  components/
    Header.tsx
    BottomNav.tsx
    CaptureSheet.tsx
    CommitmentCard.tsx
    GooglePanel.tsx
    WhatsAppPanel.tsx
    StockCard.tsx
    KeyStatus.tsx
  lib/
    types.ts
    store.ts                 # read/write data/db.json, seed
    parser.ts                # Hinglish rules + optional LLM
    speech.ts                # browser + Wispr adapter
    google.ts                # mock/real adapter
    whatsapp.ts              # mock/real adapter
    seed.ts
  data/                      # created at runtime
  Dockerfile
  docker-compose.yml
  .env.example
  .dockerignore
  README.md
```

### Suggested stack

- Next.js 14/15 App Router + TypeScript + Tailwind.
- JSON file store (`data/db.json`) — no native modules, no DB container, lowest Docker risk.
- Browser Web Speech API for the keyless demo; Wispr REST adapter behind `WISPR_API_KEY`.
- Rule-based parser for the six demo utterances; LLM adapter behind `OPENAI_API_KEY` or `GEMINI_API_KEY`.
- Google/WhatsApp panels are local simulations by default; real adapters behind env vars.

---

## 5. Data and API contracts

### Types

```ts
type Person = {
  id: string;
  name: string;
  phone: string;
  aliases: string[];
  type: "customer" | "supplier" | "staff";
};

type Commitment = {
  id: string;
  personId: string;
  personName: string;
  item: string;
  qty?: number;
  unit?: string;
  amount?: number;
  kind: "task" | "event" | "payment";
  dueAt?: string;          // ISO, Asia/Kolkata
  status: "open" | "done" | "late";
  source: "voice" | "stock" | "manual";
  note?: string;
  createdAt: string;
  closedAt?: string;
  googleTaskId?: string;
  googleEventId?: string;
};

type StockItem = {
  sku: string;
  name: string;
  qty: number;
  unit: string;
  reorderPoint: number;
  supplier: string;
};

type DB = {
  people: Person[];
  commitments: Commitment[];
  stock: StockItem[];
  messages: { id: string; to: string; body: string; at: string }[];
};
```

### API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/state` | commitments, stock, people, key status |
| POST | `/api/parse` | transcript → parsed commitment |
| POST | `/api/commitments` | create commitment |
| PATCH | `/api/commitments/:id` | close/edit |
| POST | `/api/stock/low` | create restock task + customer promise |
| POST | `/api/transcribe` | audio → text via Wispr; returns 501 "key not set" if absent |
| GET | `/api/health` | `{ ok: true }` |

### Parser rules for the demo

Handle:

- **Who:** "Sharma ji", "Ramesh", "Gupta wholesaler" → match person by alias; fallback "unknown."
- **Item:** "besan", "sugar", "atta", "doodh", "payment."
- **Qty/unit:** "do kilo", "2 kg", "paanch", "ek".
- **Time:** "aaj", "kal", "parso", "agle Somvar", "Friday", "shaam", "subah", "5 baje."
- **Amount:** "chaar hazaar", "₹4,000", "4k."
- **Intent:** payment → task + nudge; timed → event; otherwise task.

Every parse returns `confidence`. Below 0.75 → ask a clarifying question.

---

## 6. Keyless demo mode (critical)

The evaluators will run the app **without keys**. Design for that first.

```ts
const keyStatus = {
  wispr: Boolean(process.env.WISPR_API_KEY),
  llm: Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY),
  google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  whatsapp: Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID),
};
```

Rules:

- Never `throw` on a missing key.
- Never call an external API on page load.
- Show a **Demo mode** badge in the header.
- A settings sheet lists each key: "set" or "not set — using local fallback."
- The main screen, voice capture, parser, commitments, stock trigger, and panels must work with zero keys.
- If a key is present, the same UI uses the real adapter; no separate build.

---

## 7. Docker contract (must pass)

### `docker-compose.yml`

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATA_DIR=/app/data
```

### Dockerfile notes

- Multi-stage: deps → builder → runner.
- Use `node:20-bookworm-slim` (avoid Alpine native-module surprises).
- Copy `package-lock.json`; run `npm ci`.
- Install dev dependencies in the builder (needed for `next build`).
- `RUN mkdir -p /app/data`.
- `CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "3000"]`.
- Do not use `env_file` in compose.
- `.dockerignore`: `node_modules`, `.next`, `.git`, `data`, `.env*`.

### Clean test

```bash
git clone <repo> /tmp/munshi-test
cd /tmp/munshi-test
docker compose down -v
docker compose up --build
# open http://localhost:3000
```

If this fails, fix it before recording the video.

---

## 8. Hour-by-hour plan

Work backwards from **11:30 pm** submission. Leave a 30-minute buffer.

| Block | Outcome |
|---|---|
| **0:00–0:30** | Freeze scope. Create public repo. Scaffold Next.js + Tailwind. |
| **0:30–1:30** | Header, tabs, seed data, main screen. Dockerfile + compose + `.env.example`. `docker compose up` shows the app. |
| **1:30–3:00** | Mic capture, transcript, rule-based parser, confirmation card. |
| **3:00–4:00** | Create commitments, Aaj/Vaade lists, close action, local store. |
| **4:00–5:00** | Stock tab + low-stock trigger + combined restock/customer promise. |
| **5:00–6:00** | Google Tasks/Calendar panels, WhatsApp panel, query "Aaj kya pending hai?", key status. |
| **6:00–6:45** | Polish: mobile layout, Hindi copy, empty states, overdue styling. |
| **6:45–7:15** | Clean-clone Docker test. Fix. Commit. |
| **7:15–8:45** | Record and edit the 3-minute video. Upload to YouTube (unlisted). |
| **8:45–9:45** | Build the 10-slide deck. Export PDF. Check size/pages. |
| **9:45–10:15** | Optional live deploy (Render/Fly). Verify public URL. |
| **10:15–10:45** | Submission checklist. Submit once. |
| **10:45–11:00** | Buffer. Verify email. |

### If you only have 4 hours

- Skip real Google/Wispr/WhatsApp adapters. Use local panels.
- Skip live deployment.
- Use 8 deck slides.
- Record the video in one take.
- Focus on: voice → confirm → commitment → stock trigger → video.

---

## 9. Demo video (3 minutes max)

**Format:** screen recording + webcam bubble + two prepared Excalidraw frames. Do not draw live. Aim 2:45.

| Time | Shot |
|---|---|
| 0:00–0:15 | Webcam: "Kirana shops make dozens of promises a day. One gets forgotten, and the customer buys next door." |
| 0:15–0:35 | Excalidraw: 13M shops + three failures (memory, stock, follow-up). |
| 0:35–1:10 | Live app: speak "Sharma ji ko kal shaam paanch baje do kilo besan bhejna hai." Show waveform, confirmation, "haan." |
| 1:10–1:40 | Correction: "Nahi, parso." Card updates. Create task/event. Show Google Tasks/Calendar panels + WhatsApp nudge. |
| 1:40–2:10 | Stock: sugar 2 kg, reorder 5 kg. Trigger low stock. Show restock task + customer promise. |
| 2:10–2:30 | Query: "Aaj kya pending hai?" Spoken reply. Close one promise. |
| 2:30–2:50 | Impact: 50-shop pilot, 80% on-time target, 10 captures/day, <20s. |
| 2:50–3:00 | Close: repo + "voice-first because 5 seconds vs 40." |

**Rules:**

- Show live voice, not a mockup.
- Keep the webcam small; the product is the star.
- No copyrighted music.
- Check playback in incognito; YouTube public or unlisted.
- If a real integration is not configured, say "demo mode" on screen. Do not pretend.

---

## 10. Pitch deck (text-first, 10 slides)

1. **Title:** Munshi — the voice-first memory for a shopkeeper's promises. One line: speak a promise, Munshi makes sure it is kept.
2. **Problem:** One scene. 13M kirana/wholesale shops. 30–50 promises/day. One missed promise = lost sale + trust. Three failures: memory, stock, follow-up.
3. **Who:** Shopkeeper (28–55, Tier 1–3, Hinglish, Android, WhatsApp), munshi, customer. Pilot: 50 shops in one city.
4. **Solution:** The six-step voice loop. What the shopkeeper says; what Munshi does.
5. **Differentiator:** Stock-aware promise. Low stock → restock task + customer promise together. Not another to-do list.
6. **Why voice-first:** 5 seconds vs 40 seconds typing; hands busy; Hinglish; low English literacy; no dashboard.
7. **Dependencies & risks:** Wispr (STT, cost/minute, key; fallback browser), LLM (parsing, cost; fallback rules), Google Tasks/Calendar (free, OAuth verification, quota; fallback local), WhatsApp (template approval, cost; fallback in-app), hosting (cold starts). Table with mitigation.
8. **Market:** TAM 13M × ₹2,400/year ≈ ₹3,120 crore; SAM 2M digitized × ₹2,400 ≈ ₹480 crore; SOM 50k shops × ₹2,400 ≈ ₹12 crore. Label assumptions.
9. **GTM:** 50 shops in one locality → 2 distributor partners → billing/inventory app partnerships → 100 shops in 90 days → 1,000 in 12 months. ₹199/month; free 30-day pilot; supplier-sponsored tier.
10. **Roadmap / ask:** v1 keyless demo → v2 Tally/Zoho/Sheets connectors → v3 public API/MCP. Ask: pilot introductions, distributor partners, ₹X to reach 1,000 shops.

**Rules:**

- Key points as text, not images.
- PDF, ≤30 pages, ≤10 MB.
- Same numbers as the video and app.
- State the demo-mode limitation honestly.

---

## 11. Live link (optional bonus)

- Deploy the **same Docker image** to Render, Fly, or Railway.
- Set `PORT` if the platform requires it; map to 3000.
- No login; public URL; same prototype.
- Free tiers may sleep; add a cron ping or accept cold start.
- If deployment takes more than 30 minutes, skip it. The bonus is small.

---

## 12. Submission checklist

- [ ] GitHub repo is **public**.
- [ ] `docker-compose.yml` at repo root, name exact.
- [ ] `ports: - "3000:3000"`; app listens on `0.0.0.0:3000`.
- [ ] `docker compose up --build` works from a clean clone.
- [ ] Opening the port shows the app, not a default page.
- [ ] No `.env` required; `.env.example` lists every variable.
- [ ] Missing keys show "key not set" / demo mode; no crash.
- [ ] 300+ lines of custom code; meaningful commits.
- [ ] YouTube video ≤3:00, public/unlisted, live voice.
- [ ] Deck PDF ≤30 pages, ≤10 MB, text-first.
- [ ] App, video, and deck tell the same story.
- [ ] Live link public (optional) and reachable.
- [ ] Submit once; verify confirmation email.
- [ ] Fix and resubmit if the verification bounces.

---

## 13. Traps that fail builds

| Trap | Fix |
|---|---|
| Default Next.js page shows | Replace `app/page.tsx` with the Munshi main screen |
| `npm ci` fails | Commit `package-lock.json` |
| Build fails because dev deps missing | Install dev deps in the builder stage |
| App binds to `localhost` only | `next start -H 0.0.0.0 -p 3000` |
| Port mismatch | Use `3000:3000` everywhere |
| SQLite native build fails | Use the JSON store for the prototype |
| App throws on missing env | Use `process.env.X ?? ""`; never throw |
| `.env` committed | Gitignore `.env*`; only `.env.example` |
| Video over 3:00 | Trim to 2:45; check duration before upload |
| Deck over 10 MB | Export text-first PDF; compress images |
| Repo private | Make it public before submitting |
| Live link behind login | No auth on the demo |
| Submit twice | One submission only; verify before clicking |

---

## 14. First 30 minutes

1. Create a public GitHub repo named `munshi`.
2. Scaffold: `npx create-next-app@latest munshi --ts --tailwind --app --eslint`.
3. Replace the default page with the header, three tabs, and seed cards.
4. Add `Dockerfile`, `docker-compose.yml`, `.env.example`, `.dockerignore`.
5. Run `docker compose up --build`; open `http://localhost:3000`.
6. Commit and push.

If the Docker test passes in the first 90 minutes, you are on track. If it does not, stop adding features and fix the container.
