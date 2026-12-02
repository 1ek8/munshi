# Munshi — pitch deck (text-first, 10 slides)

Export as PDF, max 30 pages / 10 MB. The judges read the words, not the pictures. Keep these bullets as text.

---

## Slide 1 — Title

**Munshi**
The voice-first memory for a shopkeeper's promises.

- Speak a promise in Hinglish. Munshi remembers it, routes it, and makes sure it is kept.
- Wispr × Scaler — India Runs on Voice, Round 2.

---

## Slide 2 — Problem

A kirana shop at 6 pm:

- Five customers at the counter, a delivery boy waiting, the phone ringing.
- A regular customer asks for 2 kg besan. Out of stock.
- The owner says “kal shaam tak aa jayega.” He means it.
- He has already made dozens of promises today. By tomorrow, this one is buried in a notebook, a WhatsApp chat, and his memory.
- The customer calls at 7. The shop says tomorrow. The customer buys next door.

**Three failures:**

1. **Memory** — promises live in the owner's head, a notebook, and WhatsApp.
2. **Stock** — a promise depends on stock, but the low-stock alert is separate.
3. **Follow-up** — the customer has to call to find out.

---

## Slide 3 — Who has it

- **Primary:** kirana and wholesale shopkeepers who take orders on WhatsApp and sell on credit.
- **Secondary:** the munshi who tracks payments; the family member at the counter.
- **Beneficiary:** the customer who was promised a delivery.

**Scale (approximate):**

- ~13 million kirana and wholesale shops in India.
- 30–50 promises a day per shop.
- At least one missed or delayed promise a day.
- Pilot: 50 shops in one city.

**Why now:** cheap Android, UPI, WhatsApp Business, Hinglish-capable speech models, and free Google Tasks/Calendar APIs.

---

## Slide 4 — Solution

**Speak → structure → confirm → route → nudge → close.**

1. The shopkeeper speaks a promise in Hinglish.
2. Munshi transcribes with Wispr (browser voice in the keyless demo).
3. It extracts person, item, quantity, amount, and due time.
4. It confirms in Hinglish: “Sharma ji · 2 kg besan · kal 5:00 pm. Sahi hai?”
5. The shopkeeper says “haan” or corrects with “nahi, parso.”
6. Undated items go to **Google Tasks**; timed promises go to **Google Calendar**.
7. The customer gets a **WhatsApp** update before they have to call.
8. “Ho gaya” closes the loop.

---

## Slide 5 — Product

Three tabs, one voice loop:

- **Aaj** — today's and overdue promises, nearest first.
- **Vaade** — all promises, open/done filters.
- **Stock** — SKUs, reorder points, and the stock-low trigger.
- **Google panel** — live Tasks and Calendar (or a demo mirror without keys).
- **WhatsApp panel** — customer outbox with `wa.me` links.

**Keyless by design:** the app starts with no `.env`, shows the main screen, and runs the full loop. Missing keys show “key not set” and fall back. Evaluators can open the port and use it immediately.

---

## Slide 6 — Why voice first

- Speaking takes **5 seconds**. Typing an English form takes **40**.
- The shopkeeper's hands are busy; the counter is noisy.
- They think in Hinglish, not in an English form.
- Many cannot read English comfortably.
- Voice is the only input that fits the gap between two customers.
- It is the primary path, not a feature added on top. Typing is the fallback.

---

## Slide 7 — The differentiator: stock-aware promises

A promise is only as good as the stock behind it.

- Google Sheet / Tally / Zoho sends a low-stock signal.
- Munshi creates the **restock task** and the **customer promise** together.
- Sugar 2 kg, reorder 5 kg →
  - Task: “Order 10 kg sugar from Gupta Wholesale by Thursday.”
  - Promise: “Sharma ji, 2 kg sugar Friday tak.”
  - WhatsApp to the supplier and the customer.
- The low-stock alert is commodity. The promise + follow-up is not.

**Open at the edges:** one webhook in (`POST /api/hooks/stock-low`), one task out.

---

## Slide 8 — Dependencies and risks

| Dependency | Role | Cost / availability risk | Fallback |
|---|---|---|---|
| **Wispr Voice Interface API** | Production STT, 100+ languages, Hinglish cleanup | Per-minute cost; key required | Browser Web Speech API |
| **Google Tasks API** | Undated commitments | Free; OAuth verification; date-only due, no reminders | Local store |
| **Google Calendar API** | Timed promises + reminders | Free; OAuth verification; quotas | Local store |
| **WhatsApp Cloud API** | Customer nudges | Meta app, template approval, per-message cost | In-app outbox + `wa.me` |
| **Hosting** | Live link | Free tiers can sleep | Local Docker |

**Product risk:** trust. A wrong customer message is worse than no message. Mitigation: confirm every promise before writing; customer messages opt-in; start with self-nudges.

**Technical risk:** Google OAuth verification for public launch. Mitigation: Testing-mode test users for the pilot; minimal scopes (`tasks`, `calendar.events`).

---

## Slide 9 — Market

Assumptions: ₹199/month per shop (₹2,388/year); 13M shops.

- **TAM:** 13M × ₹2,400 ≈ **₹3,120 crore/year**.
- **SAM:** 2M digitised shops × ₹2,400 ≈ **₹480 crore/year**.
- **SOM (24 months):** 50,000 shops × ₹2,400 ≈ **₹12 crore/year**.

Wedge: shops that already take orders on WhatsApp and sell on credit. They feel the pain daily and can pay ₹199/month.

---

## Slide 10 — Go-to-market and roadmap

**First 90 days**

- 50 shops in one locality; owner-led onboarding; free 30-day pilot.
- Partner with 2 wholesale distributors; their reps onboard retailers.
- Weekly “promises kept” digest on WhatsApp.
- Target: 100 shops in 90 days, 1,000 in 12 months.

**Then**

- Tally / Zoho / Google Sheets connectors.
- Supplier-side demand signals (opt-in).
- Promise history as income proof for credit/insurance partners (consent-first).

**Ask**

- Pilot introductions to distributors and kirana clusters.
- ₹X to reach 1,000 shops and prove retention.

**Honest scope**

- The public build is a keyless prototype. Google Tasks/Calendar writes are real behind OAuth. WhatsApp is an outbox with `wa.me` links; Cloud API is optional.
