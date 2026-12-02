# Munshi

> **Status:** Hackathon prototype, archived as a checkpoint. Start with [`CHECKPOINT.md`](./CHECKPOINT.md) to resume quickly.

**Voice-first commitment tracker for kirana and wholesale shopkeepers.**

A shopkeeper makes dozens of small promises a day — "Sharma ji ka 2 kg besan kal shaam", "Ramesh se Friday ₹4,000 lena hai." Munshi turns a Hinglish voice note into a tracked commitment, writes it to Google Tasks or Google Calendar, and sends a WhatsApp update to the customer. When stock runs low, it creates the restock task and the customer promise together.

Built for the **Wispr × Scaler "India Runs on Voice"** hackathon, Round 2.

---

## Run it

### Docker (the submission path)

```bash
docker compose up --build
```

Open **http://localhost:3000**.

No `.env` file and no API keys are required. The app starts in **demo mode**: browser voice, local JSON store, in-app Google/WhatsApp panels.

### Local dev

```bash
npm install
npm run dev
```

Open http://localhost:3000.

---

## What works without keys

- Full voice loop: speak → parse → confirm → save → close.
- Hinglish parser with date/time, quantity, amount, people, and intent.
- **Aaj**, **Vaade**, and **Stock** tabs.
- Stock-low signal: one click creates a restock task and a customer promise.
- "Aaj kya pending hai?" voice query with spoken reply.
- Google Tasks + Google Calendar demo mirror.
- WhatsApp outbox with `wa.me` links.
- Settings sheet showing which keys are set.

## What needs keys

| Feature | Env vars | Without it |
|---|---|---|
| Google Tasks + Calendar live writes | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Demo mirror; local save |
| Wispr STT | `WISPR_API_KEY` | Browser Web Speech API |
| WhatsApp Cloud API | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` | In-app outbox + `wa.me` links |
| LLM parser | not used in the demo | Rule-based Hinglish parser |

The app never throws on a missing key. It shows "key not set" / "demo" and keeps working.

---

## Google Tasks + Calendar setup

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project.
3. **APIs & Services → Library** → enable:
   - **Google Tasks API**
   - **Google Calendar API**
4. **APIs & Services → OAuth consent screen**:
   - User type: **External**
   - Publishing status: **Testing**
   - Add your Google account under **Test users**
   - Scopes: `openid`, `email`, `https://www.googleapis.com/auth/tasks`, `https://www.googleapis.com/auth/calendar.events`
5. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/google/callback`
     - `https://byaniket.site/api/auth/google/callback` (only if you deploy there)
6. Copy the client ID and secret into `.env.local`:

```bash
APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
```

7. Restart the app. Open **Settings → Connect Google**.
8. Speak a promise. The task/event is written to your real Google account.

**Notes**

- Google OAuth in **Testing** mode allows only added test users. Refresh tokens expire after 7 days; reconnect before a demo.
- For Docker, put the same values in a local `.env` file. `docker-compose.yml` passes them through; the app still starts without them.
- Never commit `.env` or `data/google-tokens.json`.

---

## Demo phrases

Say these in Chrome (Hinglish):

1. “Sharma ji ko kal shaam paanch baje do kilo besan bhejna hai.”
2. “Nahi, parso.” (correction)
3. “Ramesh se Friday ko chaar hazaar lena hai.”
4. “Gupta wholesaler ko sugar ka order aaj dena hai.”
5. “Aaj kya pending hai?”
6. “Ho gaya.”

Chrome may transcribe “kal shaam” as “cal Sham”; the parser normalizes it.

**Stock demo:** open **Stock** → Sugar is 2 kg with reorder 5 kg → **Order + promise banayein**. This creates two linked commitments and two WhatsApp messages.

---

## Architecture

```
Browser (Next.js PWA)
  ├── Web Speech API (default) / Wispr adapter
  ├── Aaj | Vaade | Stock
  └── Google Tasks/Calendar panel + WhatsApp panel
        │
        ▼
Next.js API routes
  ├── /api/parse           Hinglish rule parser (+ optional LLM)
  ├── /api/commitments     local save + Google Tasks/Calendar write
  ├── /api/stock/low       restock task + customer promise
  ├── /api/hooks/stock-low webhook for Tally/Zoho/Sheet
  ├── /api/google/panels   live Google Tasks + Calendar
  └── /api/auth/google     OAuth 2.0 connect/callback/disconnect
        │
        ▼
data/db.json + data/google-tokens.json (gitignored)
```

- **Next.js 15** App Router, TypeScript, Tailwind.
- **JSON store** for the prototype — no database container, no native modules.
- **Google Tasks API** for undated commitments; **Calendar API** for timed promises and reminders.
- **Tasks API limits:** date-only due dates, no reminders, no recurrence, no push. Timed items go to Calendar.
- **WhatsApp Cloud API** optional; `wa.me` links work without it.

---

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/state` | commitments, stock, people, key status |
| POST | `/api/parse` | transcript → parsed commitment |
| POST | `/api/commitments` | save + Google sync + WhatsApp message |
| PATCH | `/api/commitments/:id` | close a commitment |
| POST | `/api/stock/low` | create restock + customer promise |
| POST | `/api/hooks/stock-low` | webhook alias for inventory tools |
| GET | `/api/google/panels` | live Tasks + Calendar |
| GET | `/api/auth/google` | start OAuth |
| GET | `/api/auth/google/callback` | OAuth callback |
| POST | `/api/auth/google/disconnect` | remove tokens |
| GET | `/api/health` | health check |

---

## Reset demo data

```bash
rm -rf data
```

The next request reseeds 6 people, 6 SKUs, and demo commitments.

---

## Known limits

- This is a Round 2 prototype, not a production multi-tenant service. The JSON store and a single Google token file are intentional simplifications.
- The browser voice provider is used for the keyless demo. The Wispr REST adapter is implemented at `POST /api/transcribe`; add `WISPR_API_KEY` to use it.
- WhatsApp automation needs a Meta app, a phone number, and template approval. The demo uses an in-app outbox and `wa.me` links.
- Google Tasks cannot store a time-of-day due date or a reminder. Timed promises are routed to Google Calendar.

---

## License

Prototype for the Wispr × Scaler hackathon.
