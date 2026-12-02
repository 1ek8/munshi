# Round 2 submission checklist

## Links

- **GitHub:** https://github.com/1ek8/munshi
- **YouTube:** _paste the unlisted link_
- **Deck PDF:** _export `PITCH-DECK.md` to PDF, max 10 MB_
- **Live link:** optional

## 1. Docker — the evaluator's path

From a clean clone:

```bash
git clone https://github.com/1ek8/munshi.git /tmp/munshi-test
cd /tmp/munshi-test
docker compose up --build
```

Open **http://localhost:3000**. It must show Munshi, not a default page.

- [ ] Docker Desktop is running.
- [ ] `docker compose up --build` succeeds.
- [ ] Port `3000:3000` is mapped.
- [ ] No `.env` file is required.
- [ ] Missing keys show “key not set” and do not crash.
- [ ] `.env.example` lists every variable.
- [ ] `data/` is gitignored; no secrets committed.
- [ ] 300+ lines of custom code; 4 commits.

## 2. Google OAuth (optional, for real writes)

```bash
gcloud config get-value project
gcloud services enable tasks.googleapis.com calendar-json.googleapis.com
```

Then in the Cloud Console:

1. **OAuth consent screen** → External → Testing.
2. Add your Google account as a **test user**.
3. Add scopes: `openid`, `email`, `.../auth/tasks`, `.../auth/calendar.events`.
4. **Credentials → Create OAuth client ID → Web application.**
5. Redirect URIs:
   - `http://localhost:3000/api/auth/google/callback`
   - `https://byaniket.site/api/auth/google/callback` (only if deployed)
6. Create `.env` next to `docker-compose.yml`:

```bash
APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
```

7. `docker compose up -d --build`.
8. Open **Settings → Connect Google**.
9. Speak a promise. Check Google Tasks and Google Calendar.

**Testing-mode notes**

- Only test users can authorize.
- Refresh tokens expire after 7 days; reconnect before the demo.
- The consent screen may show “Google hasn’t verified this app” → Advanced → Continue.

## 3. Video

- [ ] 3:00 or less. Aim 2:45.
- [ ] Public or unlisted YouTube. Vimeo/Drive rejected.
- [ ] Shows a **live voice interaction**, not a mockup.
- [ ] App, repo, and deck describe the same product.
- [ ] Plays in an incognito window.
- [ ] No copyrighted music.

Use `DEMO-SCRIPT.md`.

## 4. Deck

- [ ] PDF, max 30 pages, max 10 MB.
- [ ] Text covers: problem/solution, who/market, dependencies/risks, GTM.
- [ ] Same numbers as the video.
- [ ] Honest about demo mode vs live Google writes.

Use `PITCH-DECK.md`.

## 5. Submit

- [ ] One team member submits.
- [ ] Repo is public.
- [ ] Video link is public/unlisted and under 3:00.
- [ ] Deck PDF is under 10 MB.
- [ ] Live link is public, no login (optional).
- [ ] Submit before the deadline.
- [ ] Check the verification email; fix and resubmit if it bounces.

## Reset demo data

```bash
rm -rf data
```

The next request reseeds 6 people, 6 SKUs, and demo commitments.
