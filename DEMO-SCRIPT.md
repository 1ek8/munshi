# Munshi — 2:45 demo script

**Goal:** show a live voice interaction, the confirmation, the Google write, the stock-aware promise, and the customer follow-up — in under 3 minutes.

## Before recording

- OBS: 1920×1080, 30fps, screen + webcam bubble bottom-right + mic.
- Chrome at 110–125% zoom, one window, no personal tabs.
- Notifications off, desktop clean, phone silent.
- App running at `http://localhost:3000` (Docker or `npm run dev`).
- If Google is connected, open a second tab with Google Tasks and Google Calendar, side by side.
- Do 2–3 takes. Pick the one where the voice transcript is clean.
- Hard stop at 2:50. The submission rejects anything over 3:00.

## Shot list

| Time | Shot | Say / do |
|---|---|---|
| 0:00–0:12 | Webcam | “A kirana shop makes dozens of promises a day. One gets forgotten, and the customer buys next door.” |
| 0:12–0:30 | Excalidraw | 13M shops. Three failures: memory, stock, follow-up. “The shopkeeper is the counter, the delivery desk, and the collections agent.” |
| 0:30–0:55 | App, Aaj tab | Click the mic. Say: **“Sharma ji ko kal shaam paanch baje do kilo besan bhejna hai.”** Show the live transcript. The confirmation card appears. Say: “Notice it resolved ‘kal shaam 5 baje’ to tomorrow, 5 pm.” Click **Haan**. |
| 0:55–1:15 | App, correction | Click the mic again. Say: **“Nahi, parso.”** The card moves to the day after tomorrow. Click **Haan**. “One correction, no typing.” |
| 1:15–1:35 | Google panel + WhatsApp | Show the Google Tasks/Calendar panel and the WhatsApp outbox. “The task is in Google Tasks, the timed promise is in Calendar, and the customer gets a WhatsApp update before they have to call.” If Google is not connected, say: “This is the keyless demo mirror; the OAuth adapter writes the same objects.” |
| 1:35–2:05 | Stock tab | Open **Stock**. Sugar is 2 kg with reorder 5 kg. Click **Order + promise banayein**. Show the two linked cards and two WhatsApp messages. “One stock signal creates the restock task and the customer promise together.” |
| 2:05–2:25 | Voice query | Click the mic. Say: **“Aaj kya pending hai?”** The app reads the nearest three. Close one with the check button. “Done — the promise is closed.” |
| 2:25–2:45 | Webcam / impact | “Munshi is voice-first because speaking takes five seconds and typing an English form takes forty. Pilot: 50 shops. Target: 80% of promises closed on time, 10 promises captured per shop per day.” |
| 2:45–2:55 | End card | Repo URL + “Built with Wispr Flow, Google Tasks, Google Calendar.” |

## Exact lines

1. “Sharma ji ko kal shaam paanch baje do kilo besan bhejna hai.”
2. “Nahi, parso.”
3. “Ramesh se Friday ko chaar hazaar lena hai.” *(optional, if time)*
4. “Aaj kya pending hai?”
5. “Ho gaya.” *(or click the check button)*

## If the mic fails on camera

- Stop. Check Chrome mic permission and internet.
- If Chrome STT returns “cal Sham”, that is fine — the parser normalizes it.
- If voice still fails, use the **Type karein** fallback for one shot, but do not fake a voice interaction. Better to re-record than to pretend.
- Wispr Flow can dictate into the Type field as a backup; label it on screen.

## Do not

- Do not exceed 3:00.
- Do not use copyrighted music.
- Do not show a mockup instead of the working app.
- Do not claim a real Google write if the panel says “demo”.
- Do not show personal notifications, keys, or `.env` contents.

## Upload

1. Export 1080p MP4.
2. YouTube → **Unlisted** (public is fine too).
3. Play it in an incognito window to verify.
4. Copy the link into the submission form.
