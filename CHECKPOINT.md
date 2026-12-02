# Munshi — Project Checkpoint

**Status:** Hackathon prototype. The Wispr × Scaler Round 2 window has closed. This repo is archived as a clean checkpoint, not an active submission.
**Repo:** https://github.com/1ek8/munshi
**Tag:** `v0.1-hackathon`
**Last updated:** 2 Dec 2026

---

## Resume in 5 minutes

```bash
git clone https://github.com/1ek8/munshi.git
cd munshi
docker compose up --build
```

Open **http://localhost:3000**.

No `.env`, no API keys, and no database are required. The app starts in demo mode with browser voice, a local JSON store, a Google Tasks/Calendar mirror, and a WhatsApp outbox.

If you only have 30 minutes:

1. Open the app.
2. Click the mic and say: “Sharma ji ko kal shaam paanch baje do kilo besan bhejna hai.”
3. Confirm; correct with “nahi, parso.”
4. Open **Stock** → **Order + promise banayein** on Sugar.
5. Say “Aaj kya pending hai?”
6. Read `README.md`, then `PITCH-DECK.md`.

---

## What this is

Munshi is a voice-first commitment tracker for kirana and wholesale shopkeepers.

A shopkeeper makes dozens of small promises a day — deliveries, payments, callbacks — tied to stock and credit. They live in memory, a notebook, and WhatsApp. Munshi turns a Hinglish voice note into a structured commitment, writes undated items to Google Tasks and timed promises to Google Calendar, and sends a WhatsApp update to the customer. When stock runs low, it creates the restock task and the customer promise together.

**The thesis:** generic voice-to-task is a feature. A stock-aware promise ledger for a specific Indian user is a product.

---

## What works (verified)

- Docker Compose build and run; port `3000:3000` shows the app.
- Keyless startup: no `.env`, no keys, no crash.
- Three tabs: **Aaj**, **Vaade**, **Stock**.
- Voice capture sheet with browser Web Speech API, live transcript, waveform, retry, and text fallback.
- Hinglish parser for people, items, quantity, amount, relative dates, weekdays, and intent.
- Confirmation card with “Haan” / “Badlo” and one correction (“nahi, parso”).
- Task / calendar / payment routing.
- Local JSON store with seed data: 6 people, 6 SKUs, demo commitments.
- Close (“Ho gaya”), promise-kept counts, overdue styling.
- “Aaj kya pending hai?” query with spoken reply.
- Stock-low signal creates a restock task + customer promise + two messages.
- Google OAuth routes and real Tasks/Calendar adapters (see “Untested”).
- Wispr REST adapter at `POST /api/transcribe`.
- WhatsApp outbox with `wa.me` links, plus an optional Cloud API adapter.
- Text-first pitch deck: `munshi-pitch-deck.pdf` (10 slides, ~1.1 MB).
- Demo script: `DEMO-SCRIPT.md`.

**API-level tests that passed:** parse the six demo utterances; create a commitment; create the stock restock + promise; close a commitment; Docker health/state/parse/create/stock.

---

## What is partial or untested

Be honest with future-you:

| Area | State |
|---|---|
| **End-to-end app mic** | Code uses Chrome Web Speech API. The UI was visually tested, but a real-mic run in the app was not completed in the build environment. Test first. |
| **Google OAuth** | Flow implemented (`/api/auth/google` → callback → token store). Not tested with real Google credentials. |
| **Google Tasks/Calendar writes** | Adapters implemented. Verify after OAuth; Tasks is date-only, timed items go to Calendar. |
| **Wispr REST** | Adapter implemented against the documented API; not tested because no key was provided. The UI still uses browser STT. |
| **WhatsApp Cloud API** | Adapter implemented; not tested because no Meta app/template was set up. Demo uses the outbox + `wa.me`. |
| **Live deployment** | Not done. Docker image works; `byaniket.site` was planned but not wired. |
| **Video** | Not recorded. `DEMO-SCRIPT.md` is ready. |
| **Parser** | Rule-based, tuned for the demo phrases. Not a general Hinglish NLU. |
| **Storage** | Single-user JSON file. No auth, tenancy, migrations, or concurrency control. |
| **Docker persistence** | `data/` lives inside the container; `docker compose down` resets it. Fine for a demo, not for a pilot. |

---

## Repo map

```
munshi/
  app/
    page.tsx                  main screen
    layout.tsx, globals.css
    api/
      parse/                  transcript → structured commitment
      commitments/            create/list/close
      stock/low/              restock + customer promise
      hooks/stock-low/        webhook alias for Tally/Zoho/Sheets
      google/panels/          live Tasks + Calendar
      auth/google/            OAuth connect/callback/disconnect
      transcribe/             Wispr REST adapter
      health/
  components/
    AppShell.tsx              state, tabs, layout, query handling
    CaptureSheet.tsx          mic, transcript, correction, save
    ConfirmCard.tsx
    CommitmentCard.tsx
    GooglePanel.tsx
    WhatsAppPanel.tsx
    StockPanel.tsx
    SettingsSheet.tsx
    icons.tsx
  lib/
    parser.ts                 Hinglish rules + correction
    store.ts                  JSON store, seed, commitments, stock promise
    google.ts                 OAuth, Tasks, Calendar
    whatsapp.ts               Cloud API + wa.me
    dates.ts                  Asia/Kolkata helpers
    seed.ts, types.ts, keys.ts
  docs/
    IDEA-AND-RESEARCH.md      original idea scan + strategy
    ROUND2-PLAN.md            original build plan
  README.md
  DEMO-SCRIPT.md
  PITCH-DECK.md
  deck.html
  munshi-pitch-deck.pdf
  SUBMISSION-CHECKLIST.md
  Dockerfile
  docker-compose.yml
  .env.example
```

---

## Run

### Docker

```bash
docker compose up --build
# http://localhost:3000
```

### Local

```bash
npm install
npm run dev
```

### Reset demo data

```bash
rm -rf data
```

The next request reseeds.

---

## Real Google integration

The app is keyless by default. To write to a real Google account:

```bash
gcloud config get-value project
gcloud services enable tasks.googleapis.com calendar-json.googleapis.com
```

In Google Cloud Console:

1. **OAuth consent screen** → External → Testing.
2. Add your Google account as a **test user**.
3. Scopes: `openid`, `email`, `https://www.googleapis.com/auth/tasks`, `https://www.googleapis.com/auth/calendar.events`.
4. **Credentials → Create OAuth client ID → Web application.**
5. Redirect URIs:
   - `http://localhost:3000/api/auth/google/callback`
   - `https://byaniket.site/api/auth/google/callback` (if deployed)
6. Create `.env` next to `docker-compose.yml`:

```bash
APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
```

7. `docker compose up -d --force-recreate`.
8. **Settings → Connect Google**.
9. Speak a promise; verify Google Tasks and Google Calendar.

**Gotchas**

- Testing-mode refresh tokens expire after 7 days.
- Use `localhost`, not `127.0.0.1`, unless both are registered.
- The consent screen may show “Google hasn’t verified this app” → Advanced → Continue.
- `data/google-tokens.json` is gitignored. Never commit it.

---

## Wispr and WhatsApp

**Wispr:** `POST /api/transcribe` accepts multipart `audio` (16 kHz WAV), base64-encodes it, and calls the Wispr Voice Interface API. Set `WISPR_API_KEY`. The browser provider remains the default in the UI; wiring a “Wispr mode” toggle is a future task.

**WhatsApp:** `lib/whatsapp.ts` can send via the Cloud API when `WHATSAPP_TOKEN` + `WHATSAPP_PHONE_ID` are set. Without them, messages are stored in the outbox with `wa.me` links. Real sending needs a Meta app, a phone number, opt-in, and template approval.

---

## The demo

`DEMO-SCRIPT.md` has the full 2:45 shot list. The six phrases:

1. “Sharma ji ko kal shaam paanch baje do kilo besan bhejna hai.”
2. “Nahi, parso.”
3. “Ramesh se Friday ko chaar hazaar lena hai.”
4. “Gupta wholesaler ko sugar ka order aaj dena hai.”
5. “Aaj kya pending hai?”
6. “Ho gaya.”

Chrome may transcribe “kal shaam” as “cal Sham”; the parser normalizes it.

Demo shortcuts:

- `/?capture=1` opens the voice sheet.
- `/?tab=stock` opens the stock screen.

---

## Next steps (ordered)

1. **Run the real-mic test.** Chrome, localhost, six phrases. Fix any transcript or confirmation issues. This is the first thing to verify.
2. **Test Google OAuth end to end.** Connect an account, create a task and a timed event, close a task. Fix token refresh and error states.
3. **Talk to 10 shopkeepers.** Use the interview script in `docs/IDEA-AND-RESEARCH.md`. Record the real story. Validate whether the pain is daily and whether ₹199/month is plausible.
4. **Decide the wedge.** Kirana vs wholesale vs D2C. The stock-aware promise is strongest for shops that already take WhatsApp orders and sell on credit.
5. **Fix WhatsApp.** Cloud API template, opt-in, delivery status. Or deliberately stay `wa.me`-only and make the shopkeeper send the message.
6. **Replace JSON with Postgres.** Add auth, tenant isolation, migrations, idempotency, and a proper token store. The current single-user store is a prototype.
7. **Improve the parser.** Add Devanagari normalization/transliteration, more names, amounts, and code-mixed patterns; add an LLM fallback with a strict JSON schema.
8. **Deploy.** Docker image to Render/Fly/Railway or a VPS. Point `byaniket.site`; add the HTTPS redirect URI. The live link was optional for the hackathon but matters for a real pilot.
9. **Instrument the loop.** Promises captured/day, correction rate, % with a due date, on-time closure, customer reply rate, promises kept/week.
10. **Re-record the demo and deck** for future applications. The current deck is honest but hackathon-shaped; a pilot deck should lead with retention and willingness to pay.

---

## Open questions

- Who pays: the shopkeeper, the distributor, or the supplier? ₹199/month is an assumption.
- Does the shopkeeper want a dashboard at all, or only WhatsApp?
- Is Google Tasks/Calendar the right backend, or is it invisible plumbing that users never open?
- What is the trust failure mode? A wrong customer message is worse than no message. Confirm before sending; keep customer messages opt-in.
- Which promise type has the highest value: delivery, payment, or callback?
- Can the customer opt-in be obtained at the counter without friction?
- Is the stock signal available in the shops you care about, or do they run on memory?

---

## Known issues / tech debt

- `OPENAI_API_KEY` is listed in `.env.example` but no LLM parser is wired. The UI says “rule-based.” Remove the key or implement the adapter.
- `lib/keys.ts` still computes an `llm` flag that is unused.
- Google token storage is a single JSON file; not multi-user.
- Tasks API cannot store time-of-day due dates, reminders, or recurrence. Timed items must go to Calendar.
- The JSON store has no locking; simultaneous writes can race.
- Docker has no volume for `data/`; `docker compose down` resets the demo.
- The app is not deployed; the live-link bonus was not claimed.
- The video was not recorded before the hackathon closed.
- The parser is demo-tuned; “kal shaam” normalization is specific.

---

## Hackathon context

- Event: **Wispr × Scaler — “India Runs on Voice” / Build Out Loud**, Round 2.
- Theme: voice-first tools for India, in Indian languages.
- Deadline: 1 Dec 2026, 11:59 pm. The window has since closed.
- The repo was built as a Round 2 prototype: public GitHub, Docker Compose, keyless startup, demo video plan, text-first deck.
- Original strategy and research: `docs/IDEA-AND-RESEARCH.md`, `docs/ROUND2-PLAN.md`.

---

## If future-you disagrees with the idea

That is allowed. The durable assets are:

1. The **voice → structured commitment → Google Tasks/Calendar → WhatsApp follow-up** loop.
2. The **stock-aware promise** pattern.
3. The **Hinglish parser + confirmation/correction UX**.
4. The **keyless demo architecture** that lets anyone run it without keys.
5. The **research and positioning** in `docs/`.

Reuse those even if the user or vertical changes.
