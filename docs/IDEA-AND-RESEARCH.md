# Munshi — Final Idea & Execution Plan

**Hackathon:** Wispr × Scaler — "India Runs on Voice" (Build Out Loud)
**Track:** Small business
**Idea:** Munshi — the voice-first memory for a shopkeeper's promises
**Status:** Final direction for Round 1. Round 2 prompt drops 27 Nov; builds due 29 Nov.
**Last updated:** 26 Nov 2026

---

## 0. Decision snapshot

| Item | Decision |
|---|---|
| Final idea | **Munshi** — voice-first, stock-aware commitment ledger for kirana/wholesale shopkeepers |
| Why this one | You can get a first-hand story; daily recurring pain; voice is the natural input; Google Tasks/Calendar is a credible backend; fits the Small business track |
| What we are **not** building | A generic task app, a full inventory system, a GST billing app, or a public API platform in 48 hours |
| The differentiator | It connects **stock signals → promises → customer follow-up**. Not another to-do list. |
| The API question | Build **one connector + one webhook** for the demo. Pitch the API as "open at the edges." Do not build a platform. |
| The gate | A real 20-minute conversation with a shopkeeper. No story, no submission. |
| Round 1 submission | Paste-ready text in §4 |
| Story template | §5 |

---

## 1. Hackathon context

| Item | Detail |
|---|---|
| Theme | Build voice-first tools for India, in Indian languages |
| Tracks | Civic services, Healthcare, Education, Small business, Everyday access |
| Round 1 | Idea, Prompt, Impact — closes **26 Nov** |
| Round 2 | One common problem statement for everyone — live **27 Nov**, submit **29 Nov** |
| Round 3 | On-campus finale — **13 Dec** |
| Team | Solo or up to 3; team locks after first submission |
| Prize pool | ₹30L across 15 teams; 1st ₹7L |
| Judging (public rubric for build rounds) | Real problem ~30%, meaningful Wispr use ~30%, does it work ~30%, clear demo ~10% |

**Implication:** Round 1 is a qualifier. Do not assume you will build Munshi in Round 2 — everyone gets the same prompt. Submit a sharp idea tonight; keep the build plan ready to adapt.

---

## 2. The problem (final framing)

### The scene

A kirana or wholesale shopkeeper's day is a stream of small promises:

- "Sharma ji ka 2 kg besan kal shaam tak."
- "Ramesh se Friday ko ₹4,000 lena hai."
- "Gupta ji ko sugar aa gayi to call karna."
- "Deep-freezer wale ko 5 baje service ke liye bulana hai."

These promises are not just calendar items. They are tied to **stock, credit, and delivery**. When one is missed, the shop loses a sale and a customer's trust. When a payment promise is missed, cash flow suffers. When a delivery promise is missed, the customer buys from the shop next door.

### The three failures

1. **Memory failure.** Promises live in the owner's head, a notebook, or a WhatsApp chat. There is no single "what did I promise whom, by when" view.
2. **Stock failure.** A promise depends on stock. The shopkeeper does not know that sugar is down to 2 kg until a customer asks. The low-stock alert (if any) is separate from the customer promise.
3. **Follow-up failure.** Even when the shop remembers, the customer does not get a proactive update. The customer calls, the shop says "aaj aa jayega," and the trust erodes.

### Who exactly

- **Primary:** kirana and wholesale shopkeepers (~13 million in India, approximate) who take orders on WhatsApp and sell on credit.
- **Secondary:** the munshi/accountant who tracks payments; the family member who helps at the counter.
- **Beneficiary:** the customer who was promised a delivery or a price.

The sharpest pain is in shops where the owner is also the counter, the delivery desk, and the collections agent — there is no operations team, no CRM, and no patience for another dashboard.

### Why existing tools fail

| Tool | Why it fails for this user |
|---|---|
| Google Tasks/Calendar | Powerful, but typing in English is slow; no customer link; no stock context; no WhatsApp nudge |
| WhatsApp | The interface they already use, but it does not remember, prioritize, or close the loop |
| Notebook/udhaar book | Fast, but no reminders, no search, no follow-up |
| Billing/inventory apps (Vyapar, myBillBook) | Built for billing and stock, not for promises; mostly form-first; no voice; no customer follow-up loop |
| Generic task apps (Todoist, TickTick) | English-first, desk-worker-first, app-siloed; no Hinglish, no shop workflow |
| Google Assistant/Siri | One-shot commands, no confirmation, no customer link, no stock context |

### Why now

- Cheap Android + UPI + WhatsApp Business API are already in the shop.
- Speech models now handle Hinglish and code-mixing well enough to capture names, items, and dates.
- Google Tasks/Calendar APIs are free and public.
- Small shops are under pressure to look organized: WhatsApp orders, credit, delivery, and GST.

---

## 3. The idea

### One line

**Munshi turns a 20-second Hinglish voice note into a promise that is linked to a person, an item, and a date — then makes sure it is kept.**

### The loop

```
Speak → Structure → Confirm → Route → Nudge → Close
```

1. **Speak.** The shopkeeper sends a voice note on WhatsApp (or taps the mic in the PWA).
2. **Structure.** Wispr Flow's Voice Interface API transcribes and cleans the speech. An LLM extracts: person, item, quantity, due date/time, intent (task / event / payment / query), and confidence.
3. **Confirm.** Munshi replies with a short confirmation in the same language: "Sharma ji — 2 kg besan, kal 27 Nov, 5 pm. Sahi hai?" The shopkeeper can say "haan" or correct it ("nahi, parso").
4. **Route.**
   - Undated checklist item → Google Tasks.
   - Timed promise/reminder → Google Calendar (with a popup reminder).
   - Payment promise → Google Task + WhatsApp nudge.
   - Query → read Tasks + Calendar, answer by voice.
5. **Nudge.** At the right time, Munshi messages the shopkeeper and (optionally) the customer: "Sharma ji, aapka 2 kg besan aaj shaam 5 baje tak pahunch jayega."
6. **Close.** The shopkeeper replies "done" or taps a button; the task closes in Google Tasks. The promise-kept score updates.

### The stock-aware twist

A promise is only as good as the stock behind it. When a stock signal arrives — from a Google Sheet, Tally, Zoho, or any tool via a webhook — Munshi creates the **restock task and the customer promise together**:

> Stock: sugar = 2 kg (reorder point 5 kg)
> → Task: "Order 10 kg sugar from Gupta wholesaler by Thursday"
> → Customer promise: "Sharma ji, aapka 2 kg sugar Friday tak aa jayega"
> → Calendar reminder: Thursday 11 am, call Gupta

This is the difference between a to-do list and a shop workflow. The low-stock alert is commodity; the **promise + follow-up** is not.

### Product principles

1. **WhatsApp-first.** The shopkeeper should never need to open a dashboard.
2. **Google is the backend, not the product.** Tasks/Calendar are where the family and munshi already look.
3. **Voice in, voice out.** Confirmation and queries should work without reading English.
4. **One screen, one question.** If the app needs a tutorial, it has failed.
5. **Open at the edges.** One webhook in, one task out. Do not build a platform in 48 hours.
6. **Never write silently.** Always show the resolved date/time/person before committing.

---

## 4. Round 1 submission (paste-ready)

### Full version

**Idea:** Munshi — the voice-first memory for a shopkeeper's promises.

**Problem statement:** A kirana shopkeeper's day is a stream of small promises: "Sharma ji ka 2 kg besan kal shaam", "Ramesh se Friday ko ₹4,000 lena hai", "Gupta ji ko sugar aa gayi to call karna." These promises are tied to stock, credit, and delivery — not just time. They live in memory, a notebook, and WhatsApp. When one is missed, the shop loses a sale and a customer. Existing task apps are English-first and form-first. Inventory apps send a low-stock alert but do not turn it into a customer promise. Nobody connects the three.

**Who has this problem:** ~13 million kirana and wholesale shopkeepers in India who take orders on WhatsApp and sell on credit, plus the munshi who tracks payments and the customer who was promised a delivery. The pain is sharpest in shops where the owner is also the counter, the delivery desk, and the collections agent — there is no operations team and no patience for another dashboard.

**How the idea solves it:** The shopkeeper speaks in Hinglish. Munshi turns it into a commitment linked to a person, item, quantity, and date. It writes undated items to Google Tasks, timed items to Google Calendar, and sends a WhatsApp nudge to the shopkeeper and a polite update to the customer. When stock runs low — from a Google Sheet, Tally, or any inventory tool via a webhook — Munshi creates the restock task and the customer promise together. The shopkeeper never opens a dashboard; Google is the backend, WhatsApp is the interface, and the commitment graph is the product.

**Why it is different:** It is not another to-do list. It is the missing link between stock, promises, and follow-up — open at the edges, one webhook in, one task out.

**Track:** Small business.

### Short version (if the form has a word limit)

**Problem:** Kirana shopkeepers make 30–50 promises a day — deliveries, payments, callbacks — tied to stock and credit. They live in memory, a notebook, and WhatsApp. Missed promises cost sales and trust.

**Who:** ~13 million shopkeepers who take orders on WhatsApp and sell on credit.

**How:** Speak in Hinglish → Munshi extracts person, item, quantity, and date → writes tasks to Google Tasks and timed reminders to Google Calendar → nudges the shopkeeper and customer on WhatsApp. A low-stock webhook creates the restock task and the customer promise together.

**Why different:** It connects stock signals to promises and follow-up, not just to a checklist.

---

## 5. The story (template + interview script)

### Why the story matters

Judges fund people, not market sizes. The masterclass advice is right: a first-hand story makes the problem credible and makes you credible. A borrowed story — construction workers, ASHAs — collapses under one follow-up question.

**The rule:** one scene, one person, one consequence. Not "India has 13 million shops."

### Fill-in template

> On **[date]**, at **[shop name, locality]**, I watched **[person/role]** promise **[customer]** **[item and quantity]** by **[time]**. **[What went wrong.]** The cost was **[lost sale / angry customer / payment delay / ₹ amount]**. He currently tracks these promises in **[notebook / WhatsApp / memory / billing app]**. I spoke to **[N]** shopkeepers; **[M]** said **[pattern]**. That is when I realised **[one-sentence insight]**.

### Example (replace every detail with something true)

> On 18 November, at Sharma General Store in [locality], I watched the owner promise a customer 2 kg besan by 6 pm. The supplier's tempo arrived at 7:30, the customer had already left, and the shop lost the sale and the customer's trust. He tracks these promises in a notebook, a WhatsApp chat, and his head. I spoke to six shopkeepers on the same lane; five said they miss at least one promise a day, and none could tell me how many were pending right now. That is when I realised the problem is not remembering — it is that stock, promises, and follow-up live in three different places.

### 20-minute interview script

Do not pitch. Ask, listen, and ask for a demo of their current system.

1. "Walk me through today's orders and promises — from morning to now."
2. "What did you forget last week? What happened because of it?"
3. "How do you track udhaar, deliveries, and callbacks today? Show me."
4. "What do you use WhatsApp for — orders, payments, both? Who replies?"
5. "When stock runs out, how do you decide what to order and whom to call?"
6. "If an app remembered your promises and nudged the customer, what would you pay? What would make you stop using it?"

**Follow-ups that produce gold:**

- "Can you show me the last message where a customer complained?"
- "How many pending promises do you have right now? Can you count them?"
- "What happens when you go to your village for two days?"
- "Who else in the shop needs to see this?"

**Ask permission:** "Can I call you next week to show you a prototype?" A yes is worth more than a hundred survey responses.

### Story quality checklist

- [ ] A specific date, place, and person.
- [ ] One scene, not a demographic.
- [ ] A consequence in rupees or trust.
- [ ] The current workaround, shown not guessed.
- [ ] A pattern from N conversations.
- [ ] One sentence of insight.
- [ ] No jargon, no "AI-powered," no "revolutionary."
- [ ] You can answer five follow-up questions without guessing.

### If you do not have access

Be honest. Do not submit Munshi on a borrowed story. Options:

1. **Family/relative shop** — the strongest source.
2. **A shop you visit daily** — ask for 20 minutes; shopkeepers are usually happy to talk about their work.
3. **Hostel mess/canteen, tailor, chemist, hardware shop** — adjacent promise-heavy businesses; the same loop applies.
4. **A wholesaler or distributor** — even better for the stock-aware angle.
5. **Pivot to a domain you have lived** — hostel, family health, tuition, campus administration. Tell me the domain and we will shortlist.

---

## 6. Novelty: what is actually new

| Version | Novelty | Why |
|---|---:|---|
| Generic voice → task/calendar | 1.0 | Google Assistant, Siri, Todoist Ramble (Jan 2026, 40 languages) |
| Voice → task for kirana | 2.5 | VoiceKhata owns voice billing; Khatabook owns udhaar |
| **Voice → stock-aware commitment + WhatsApp follow-up** | **3.5–4.0** | Connects inventory signals to promises and customer nudges; no one owns this exact loop |
| "We built an API for grocery apps" | 2.0 | Two-sided cold start; the big kirana apps are closed; MCP already crowded |
| "MCP for inventory" | 1.5 | Zoho Inventory, InvenTree, LEAFIO, Simple Inventory already ship MCP servers |

### The real moat

Not the API. Not the model. Not the Google integration. The moat is:

1. **The commitment graph** — who was promised what, by when, and whether it was kept, across voice, WhatsApp, stock, and calendar.
2. **The shop's contact aliases** — "Sharma ji", "Sharma ji (besan)", the phone number, the credit terms. This is messy, local, and hard to copy.
3. **Distribution** — becoming the default voice layer for a distributor's retailer network, a billing app's customer base, or a WhatsApp community of shopkeepers.

### What not to claim

- Do not say "world's first" or "no one has built this."
- Do not say "seamless integration with all grocery apps." It is not true (see §7).
- Do not say "AI-powered" without showing the voice interaction.
- Do not call it an "API platform" in the 2-minute demo.

---

## 7. The API question

### Verdict

| Question | Answer |
|---|---|
| Can you build your own API? | **Yes, trivially.** REST + API keys + webhooks. A weekend. |
| Will existing grocery apps integrate with it? | **Unlikely at zero traction.** Two-sided cold start; the biggest kirana apps are closed. |
| Is it a moat? | **No.** APIs are copyable. Distribution and workflow depth are the moat. |
| Is it a good hackathon selling point? | **Yes — only if you show one real connector, not a platform.** |
| Should it be the core of the 48-hour build? | **No.** One webhook + one connector is enough. |

### The hard facts (verify before pitching)

| System | Integration surface | Implication |
|---|---|---|
| **Vyapar** | No general-purpose public API; built-in exports (Google Sheets, WhatsApp) | You cannot "seamlessly sync" with it today |
| **myBillBook** | Public listings indicate API not supported | Same |
| **TallyPrime** | XML over HTTP, ODBC, JSON from Release 7.0 | Viable for wholesalers, but desktop + local bridge; not a 2-day build |
| **Zoho Inventory** | REST API + MCP server | Viable for SMB/D2C; not the typical kirana |
| **Shopify / WooCommerce** | REST APIs | Viable for D2C sellers |
| **Odoo** | XML-RPC / JSON-RPC | Mid-market ERP |
| **Google Sheets** | Sheets API | The universal API of semi-digital shops; easiest demo |
| **MCP inventory servers** | Zoho Inventory, InvenTree, LEAFIO, Simple Inventory | "MCP for inventory" is already a category |

**Bottom line:** "Seamless integration with existing grocery tracking apps" is mostly not possible today. The big kirana apps do not expose APIs. Build **outbound connectors** to the tools that do (Sheets, Tally, Zoho), not an **inbound platform** that waits for partners.

### The version that works

> **Munshi is open at the edges. It connects the tools a shop already uses to the promises it makes.**

- **One inbound trigger:** a low-stock event from a Google Sheet / Tally / Zoho webhook.
- **One outbound commitment:** a restock task in Google Tasks + a supplier WhatsApp + a customer promise.
- **One visible interface:** WhatsApp. The shopkeeper never opens Google Tasks.

This is a **stock-aware commitment layer**, not an inventory sync.

### Demo without a closed app

Use a **Google Sheet** as the inventory system:

| SKU | Qty | Reorder point | Supplier |
|---|---:|---:|---|
| Sugar | 2 kg | 5 kg | Gupta Wholesale |
| Besan | 8 kg | 4 kg | Sharma Traders |

A webhook fires when sugar < 5 kg. Munshi creates:

- Task: "Order 10 kg sugar from Gupta Wholesale by Thursday" (Google Tasks).
- Calendar: Thursday 11 am, call Gupta (Google Calendar).
- WhatsApp to Gupta: "10 kg sugar, Thursday."
- WhatsApp to customer: "Sharma ji, aapka 2 kg sugar Friday tak aa jayega."

In the pitch: **"This is the same webhook Tally or Zoho would call."** That is honest, demoable, and impressive without overbuilding.

### API sketch (v2 — not the hackathon build)

```http
POST /v1/commitments
Authorization: Bearer <api_key>
Idempotency-Key: <uuid>
Content-Type: application/json

{
  "tenant_id": "shop_123",
  "person": { "name": "Sharma", "phone": "+91..." },
  "item": { "name": "besan", "qty": 2, "unit": "kg" },
  "due_at": "2026-11-27T18:00:00+05:30",
  "source": "voice",
  "channel": "whatsapp"
}
```

```
GET  /v1/commitments?status=open&due_before=2026-11-28
POST /v1/commitments/{id}/close
POST /v1/hooks/stock-low   { sku, qty, reorder_point, source }
```

Webhook events: `commitment.created`, `commitment.due_soon`, `commitment.overdue`, `commitment.closed`, `stock.low`.

Rules:

- Tenant isolation on every query.
- API key per tenant; rotate on demand.
- Idempotency key on writes.
- Rate limit per tenant.
- Never expose another shop's customer data.
- Keep the schema small; version it (`/v1`).

### Why not build a platform now

- **Cold start:** inventory apps will not integrate with a no-name API.
- **Closed incumbents:** the biggest kirana apps have no public API.
- **Judging:** API architecture does not win a voice-first hackathon; a working user demo does.
- **Scope:** a public API means auth, billing, docs, support, SLAs, versioning. That is a company, not a weekend.

**Positioning:** "We are not another silo. We write to the tools shops already use and expose one webhook for the tools that want to push stock signals." That is a credible seed of an ecosystem without pretending to be one.

---

## 8. Product scope

### v1 — Hackathon (27–29 Nov)

- Voice capture on WhatsApp or PWA (Wispr API).
- Parse person, item, quantity, date/time, intent.
- Confirmation + one correction ("nahi, parso").
- Write tasks to Google Tasks; timed items to Google Calendar.
- WhatsApp nudge to the shopkeeper (customer nudge optional).
- One Google Sheet stock trigger → restock task + customer promise.
- A simple "aaj kya pending hai?" query.
- Hindi/Hinglish UI; English fallback.

### v2 — Pilot (2–6 weeks)

- Tally or Zoho connector (pick one).
- Customer reply handling ("aa gaya", "nahi aaya").
- Promise-kept score per shop.
- Multi-user: owner + munshi.
- Contact aliases and credit terms.
- Weekly WhatsApp digest.

### v3 — Platform (3–6 months)

- Public `/v1` API + webhooks.
- MCP server for AI assistants (read commitments, create restock tasks).
- Supplier-side demand signals (opt-in).
- Credit/insurance partnerships using promise history (careful: DPDP consent).

### Non-goals

- Full inventory management.
- GST billing / e-invoicing.
- Accounting / ledger.
- Delivery logistics.
- A generic task manager for knowledge workers.

---

## 9. Technical architecture

### Diagram

```
WhatsApp voice note / PWA mic
        │
        ▼
Wispr Flow Voice Interface API  (WebSocket /ws, REST /api)
        │  clean transcript (100+ languages, filler removed)
        ▼
LLM parser  →  JSON {intent, person, item, qty, unit, due_at,
        │             confidence, list, recurrence}
        ▼
Confirmation  (WhatsApp reply or editable card; resolved date/time shown)
        │
        ├── task (no time)          → Google Tasks API   tasks.insert
        ├── event / timed reminder  → Google Calendar API events.insert (+ freebusy)
        ├── payment promise         → Google Task + WhatsApp nudge
        ├── stock-low webhook       → restock task + customer promise
        └── query                   → read Tasks + Calendar, answer by voice
        │
        ▼
Postgres: people, aliases, commitments, stock_signals, events, audit_log
```

### Suggested stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js PWA + WhatsApp | A web link is easier for judges than an APK; WhatsApp is the real interface |
| Backend | Node/TypeScript (Fastify) or FastAPI | Fast to build, easy Google/Wispr SDKs |
| Speech | Wispr WebSocket API, REST fallback | Streaming, lower latency, Hinglish cleanup |
| Parsing | Gemini 2.5 Flash / GPT-4o-mini / Sarvam-M | Strict JSON schema + few-shot Hinglish examples |
| Google | OAuth 2.0 + Tasks API v1 + Calendar API v3 | Free, public, documented |
| Stock trigger | Google Sheets API + webhook | The universal "API" of semi-digital shops |
| Messaging | WhatsApp Cloud API (or Twilio sandbox) | The shopkeeper's existing habit |
| DB | Postgres (Supabase/Neon) | Simple, hosted, fast |
| Deploy | Vercel + Render/Fly | One-click, HTTPS, easy test users |

### Google Tasks vs Calendar: routing rules

| User says | Destination | Why |
|---|---|---|
| "Kal Sharma ji ko sample bhejna hai" (no time) | Task, due tomorrow | Date-only is fine |
| "Kal shaam 5 baje sample bhejna hai" | Calendar event 5:00–5:30 + popup reminder | Tasks API cannot store 5 pm or remind |
| "Ramesh se Friday ₹4,000 lena hai" | Task due Friday + WhatsApp nudge at 11 am | Payment promise; app-owned reminder |
| "Agle Somvar doctor 11 baje" | Calendar event + 1-hour reminder + conflict check | Timed, attendee, reminder |
| "Aaj kya pending hai?" | Read Tasks + Calendar, merge, speak | Query |

### Google API limits you must design around

**Google Tasks API v1**

- OAuth 2.0 only; no API key.
- Scopes: `tasks` or `tasks.readonly`.
- Quota: 50,000 queries/day courtesy limit.
- **Due date is date-only.** Time is ignored.
- **No reminders.** No reminder field.
- **No recurrence.** Cannot create or read recurring tasks.
- **No push notifications.** Poll with `updatedMin`.
- **Subtasks: one level only.**
- No attachments, priority, tags, or sharing via API.

**Google Calendar API v3**

- Scopes: `calendar.events` (minimum for write), `calendar.freebusy`.
- Supports `dateTime`, `timeZone`, `recurrence` (RRULE), `reminders.overrides`, `attendees`, `sendUpdates`.
- `freebusy.query` for conflict detection.
- `events.watch` for push requires a verified HTTPS domain; skip for the hackathon.
- Quotas are generous; check the Cloud console.

**OAuth gotchas**

- Calendar and Tasks are sensitive scopes. Public launch needs Google verification: privacy policy, homepage, demo video, scope justification.
- In **Testing** mode: max 100 test users; **refresh tokens expire after 7 days**. Re-auth before the demo.
- Add judges as test users, or use a demo account you control.
- Request the minimum scopes; store tokens encrypted; support revocation.

### WhatsApp notes

- WhatsApp Cloud API requires a Meta app, a phone number, and **template approval** for outbound messages.
- Utility templates are cheaper than marketing; users must opt in.
- For the hackathon, use a test number/sandbox or pre-record the WhatsApp interaction if approval is pending.
- Always have a fallback: local notification or SMS.

### Data model (minimum)

```
Person(id, tenant_id, name, phone, aliases[], type, credit_terms)
Commitment(id, tenant_id, person_id, item, qty, unit, due_at, status,
           source, confidence, google_task_id, google_event_id,
           created_at, closed_at)
StockSignal(id, tenant_id, sku, qty, reorder_point, source, received_at)
Event(id, tenant_id, type, payload, delivered_at, attempts)
AuditLog(id, tenant_id, actor, action, entity, before, after, at)
```

### Failure handling

| Failure | Behaviour |
|---|---|
| Low ASR confidence on a name | Ask: "Sharma ji — sahi hai?" Show contact chips |
| Ambiguous time ("5 baje") | Ask am/pm, or show two chips; never guess silently |
| Duplicate promise | Check open commitments for same person + item + date; ask "pehle se hai, update karun?" |
| Network loss | Queue locally; retry with backoff; show "saved, will sync" |
| Google API error | Retry; keep local copy; surface "sync pending" |
| WhatsApp template rejected | Fallback to local notification/SMS for the demo |
| Stock webhook duplicate | Idempotency key per signal |

---

## 10. Build plan

### Tonight — Round 1 (26 Nov)

- [ ] Fill the story template with real details.
- [ ] Pick the track: **Small business**.
- [ ] Paste the submission from §4.
- [ ] Add one quantified impact line (see §13).
- [ ] Check team lock before submitting.
- [ ] Submit before midnight; screenshot the confirmation.

### Round 2 — 48 hours (27–29 Nov)

**Day 1 (27 Nov)**

| Block | Work |
|---|---|
| 0–2h | Read the prompt; decide if Munshi fits. If not, adapt the same loop to the prompt. |
| 2–6h | Google OAuth, Tasks insert/list, Calendar insert, timezone handling |
| 6–10h | Wispr WebSocket, LLM parser, confirmation flow |
| 10–14h | Corrections, ambiguity handling, duplicate check |
| 14–18h | WhatsApp nudge (sandbox), Hindi copy, seed data |
| 18–24h | Google Sheet stock trigger + webhook; end-to-end test |

**Day 2 (28 Nov)**

| Block | Work |
|---|---|
| 0–4h | Edge cases: names, amounts, "kal/parso", conflict check |
| 4–8h | Demo UI/WhatsApp script, promise-kept view |
| 8–12h | Record 2-minute demo; deploy; add test users |
| 12–16h | Buffer, bug fixes, README, usage card |
| 16–20h | Submit early; do not wait for the deadline |

**29 Nov:** submit by noon if possible. Keep a backup video.

### Demo data

Seed 5 customers, 6 SKUs, 3 suppliers, and a week of promises. Use realistic Hinglish names and amounts. Pre-load one low-stock signal so the demo does not depend on a live Sheet write.

---

## 11. Two-minute demo script

**0:00–0:10 — Hook**

> "This is Sharma General Store. Every day, the owner makes 40 promises. He remembers maybe 30."

Show a notebook, a WhatsApp chat, and a shelf with a near-empty sugar jar.

**0:10–0:30 — Voice capture**

> Shopkeeper: "Sharma ji ko kal shaam 5 baje 2 kilo besan bhejna hai."

Show the confirmation: "Sharma ji — 2 kg besan, kal 27 Nov, 5:00 pm. Sahi hai?"

**0:30–0:45 — Correction**

> Shopkeeper: "Nahi, parso."

Card updates to 28 Nov, 5 pm. This proves it is a conversation, not a dictation.

**0:45–1:05 — Payment promise**

> "Ramesh se Friday ko ₹4,000 lena hai."

Task due Friday; WhatsApp nudge scheduled for Friday 11 am.

**1:05–1:30 — Stock-aware promise (the differentiator)**

Show the Sheet: sugar = 2 kg, reorder point 5 kg.

> Munshi: "Sugar kam hai. Gupta wholesaler ko 10 kg ka order, aur Sharma ji ko Friday ka promise."

Cut to Google Tasks (restock task) and Google Calendar (Thursday call), then WhatsApp to Gupta and Sharma ji.

**1:30–1:50 — Query**

> "Aaj kya pending hai?"

Munshi reads back 3 promises in Hindi, with the nearest due first.

**1:50–2:00 — Close**

> "Munshi is not another to-do list. It connects stock, promises, and follow-up — in the language the shopkeeper already speaks. Google Tasks and Calendar are the backend. WhatsApp is the interface. The commitment graph is the product."

Show the live link and the Google Tasks/Calendar windows updating.

---

## 12. Judge Q&A / objection handling

| Objection | Answer |
|---|---|
| "Isn't this just Todoist/Google Tasks?" | Those store tasks. Munshi connects a promise to a person, a stock position, and a customer follow-up. The task list is the backend, not the product. |
| "Why Google Tasks/Calendar?" | The shopkeeper's family and munshi already look there; it is free, reliable, and syncs across devices. We do not ask them to learn a new system. |
| "Will shopkeepers pay?" | ₹199–299/month. One saved promise a week pays for it. Validate with 10 shops before scaling. |
| "Why won't Vyapar/myBillBook build this?" | They own billing and stock records. Voice-first promises + customer follow-up is a different workflow. We integrate rather than compete. |
| "Isn't WhatsApp enough?" | WhatsApp is the interface, not the memory. It does not prioritize, link to stock, or close the loop. |
| "What about privacy?" | Consent, minimum data, tenant isolation, delete on request. DPDP-aligned. Never share one shop's customer data with another. |
| "How accurate is Hinglish ASR?" | Wispr handles code-mixing well; we confirm names and numbers, keep contact aliases, and allow voice correction. |
| "What is the API?" | One webhook in (stock-low), one task out. Open at the edges, not a platform. |
| "What is the moat?" | The commitment graph, contact aliases, and distribution through distributor/billing networks. |
| "What if the shopkeeper can't read?" | Voice replies, icons, and a WhatsApp voice note. No English dashboard. |
| "Why not build this for construction/ASHA?" | Those are real problems, but we do not have first-hand access. We build where we can observe and validate. |

---

## 13. Metrics

**North star:** promises kept per shop per week.

**Leading indicators:**

- Capture rate: promises captured / promises made.
- Correction rate: % of captures edited.
- Time to capture: target < 20 seconds.
- % of promises with a due date/time.
- % of promises closed on time.
- Customer reply rate on WhatsApp nudges.
- Stock-out-to-promise conversion (how often a low-stock signal becomes a customer promise).

**Business:**

- Weekly active shops.
- ₹ per shop per month.
- Churn after 30 days.
- CAC via distributor/billing partner.

**Demo metrics to quote:**

- 10/10 test utterances parsed correctly.
- < 3 seconds from voice end to confirmation.
- 0 typing steps.
- 1 low-stock signal → 1 restock task + 1 customer promise in < 10 seconds.

---

## 14. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Google OAuth verification delays | Test users only; demo account; re-auth before demo (7-day refresh tokens) |
| Tasks API limits (no reminders/recurrence/time) | Route timed items to Calendar; app-owned reminders |
| WhatsApp template approval pending | Sandbox, pre-recorded interaction, local notification fallback |
| Scope creep (full inventory) | One trigger, one SKU flow; everything else is v2 |
| Shopkeeper trust / privacy | Consent, explain data use, delete on request, tenant isolation |
| Incumbent copies the feature | Verticalize deeper (aliases, credit terms, supplier network); move fast |
| ASR errors on names/amounts | Confirmation, aliases, voice correction, number read-back |
| Story is borrowed | Do the 20-minute interview or pivot |
| Demo fails live | Recorded backup video; seeded data; local fallback |
| Team lock | Finalize teammates before first submission |

---

## 15. Submission checklist

- [ ] Story filled with a real date, place, person, and consequence.
- [ ] Track selected: Small business.
- [ ] Title + one-line pitch.
- [ ] Problem statement: one user, one moment, one loss.
- [ ] Who: segment + approximate size + why underserved.
- [ ] How: 4–6 steps, naming Wispr, Google Tasks, Google Calendar, WhatsApp, the stock webhook.
- [ ] Why different: stock-aware commitment, not another task app.
- [ ] Impact: one quantified number you can defend.
- [ ] Demo plan: what the 2-minute video shows.
- [ ] No "world's first" or "seamless integration with all apps."
- [ ] Team lock checked.
- [ ] Submitted before midnight; confirmation saved.
- [ ] Round 2 prompt calendar reminder set for 27 Nov.

---

## Appendix A — 26-idea novelty scan (background, Nov 2026)

Novelty = how rare is a voice-first, India-specific product for this exact user. Not a business-quality score.

| # | Voice-first problem | Who | Closest existing | Nov. |
|---:|---|---|---|---:|
| 1 | Vet triage for livestock | Dairy farmers | Pashu Sanjivni, VetBharat | 5.0 |
| 2 | Tailor/karigar order book | Tailors | Paper notebook | 4.8 |
| 3 | Domestic worker wage ledger | 30M workers | ServiceBook, MaidCircle | 4.5 |
| 4 | CSC/VLE form copilot | 5L operators | CSC portal | 4.5 |
| 5 | ASHA incentive claim | ~1M ASHAs | e-ASHA, ASHA Soft | 4.3 |
| 6 | Construction muster roll | Small contractors | Mistri, HajariBook | 4.2 |
| 7 | Hospital bill explainer | Caregivers | BillOkay | 4.0 |
| 8 | Court case diary | ~1.7M advocates | Digital Lawyer Diary | 4.0 |
| 9 | Prescription read-back | Chemists | Billing software | 4.0 |
| 10 | Home-care handover | Nurses, families | ShiftVoice | 3.8 |
| 11 | Land/property paper explainer | Rural heirs | Legal tech | 3.8 |
| 12 | Tenant agreement + receipts | Renters | NoBroker | 3.7 |
| 13 | **Kirana commitment ledger (Munshi)** | 13M shops | VoiceKhata, Khatabook, Todoist Ramble | 3.5–4.0 |
| 14 | Gig worker income proof | 8M+ riders | KarmaLife, OkCredit | 3.5 |
| 15 | Truck driver trip sheet | 10M truckers | Fleet apps | 3.3 |
| 16 | Spoken reading fluency | 250M students | Read Along, ASER | 3.2 |
| 17 | Small clinic front desk | 1M+ clinics | Practo, Eka Care | 3.0 |
| 18 | Field-agent claim capture | Insurance agents | Insuretech apps | 3.0 |
| 19 | Teacher daily log | 10M teachers | Shaala Darpan | 3.0 |
| 20 | Civic grievance + escalation | Urban citizens | Swachhata, PGRS | 2.5 |
| 21 | Scheme eligibility navigator | Rural citizens | Jio, Paytm, Google | 2.2 |
| 22 | Kirana voice billing | 13M shops | VoiceKhata, SpeakBill | 1.8 |
| 23 | Elder medicine reminder | 140M elderly | Many apps | 1.5 |
| 24 | Spoken English practice | Students | ELSA, Speak | 1.2 |
| 25 | Generic voice → tasks/calendar | Knowledge workers | Assistant, Siri, Todoist Ramble | 1.0 |
| 26 | Meeting notes | Knowledge workers | Wispr Notetaker, Otter | 1.0 |

**Why Munshi wins for you:** it is the highest-ranked idea you can actually observe first-hand, build in 48 hours, and explain in one scene. Hajri scores higher on paper but fails the authenticity test.

---

## Appendix B — Sources / verification notes

- Hackathon: `hackos.scaler.com/wispr` — theme, tracks, dates, prizes, FAQ.
- Wispr Voice Interface API: `api-docs.wisprflow.ai` — WebSocket `/ws`, REST `/api`, API key or client-side auth, 100+ languages.
- Google Tasks API: `developers.google.com/workspace/tasks` — OAuth only, 50k/day, date-only due, no reminders/recurrence/push.
- Google Calendar API: `developers.google.com/calendar/api/v3/reference` — events, reminders, recurrence, freebusy, watch.
- Todoist Ramble: Todoist help + TechCrunch, 21 Jan 2026 — voice-to-tasks, 40 languages, Gemini 2.5 Flash Live.
- Vyapar API: API2Cart integration note — no general-purpose public REST API; built-in Sheets/WhatsApp exports.
- myBillBook API: SourceForge comparison — "API Not Supported."
- TallyPrime: TallyHelp integration docs — XML over HTTP, ODBC, JSON from Release 7.0.
- Zoho Inventory: REST API + MCP server (Futurum, 2026).
- Inventory MCP: InvenTree, LEAFIO, Simple Inventory Management.
- VoiceKhata: `voicekhata.com` — 1 lakh+ downloads, 10 Indian languages.
- BillOkay: `billokay.com` — WhatsApp hospital bill audit; why bill audit is not a 5/5 novelty.
- ShiftVoice: `shiftvoice.app` — voice-first nursing handoff; why home-care handover is not a 5/5 novelty.
- Digital Lawyer Diary: `digitallawyerdiary.com` — 10,000+ advocates; why court diary is not a 5/5 novelty.
- India OOP health spending: ~47% of total health expenditure; ~90M pushed into catastrophic spending (Frontiers in Public Health, 2025; WHO/World Bank).
- Market sizes (approx): ~13M kirana, ~70M construction workers, ~30M domestic workers, ~1M ASHAs, ~1.7M advocates.

All market-size numbers are approximate. Re-check before putting them in a pitch deck.
