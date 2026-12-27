# Hevy Labs submission package — NextSet (Best Insight)

Status 27 Dec 2026: Hevy account created (username realsinaga, Free, email login saved in Secure Vault).
Bos approved 27 Dec 2026 21:40 WIB: register Render ourselves with Bos email, free/no card.
Render docs checked 27 Dec 2026: Free web service is $0 and first-deploy docs say no payment required;
some unverified accounts may still be asked for card verification in practice — if that appears, STOP,
do not add a card. Koyeb is not a fallback for a new free account (free signups closed / card);
Deno Deploy is a possible no-card fallback but may require GitHub authentication and is sunsetting.
Prepared locally: `render.yaml` (Free web service, `/health`, secret env vars `sync: false`),
`.gitignore`, and `RENDER_EXTERNAL_URL` fallback for `BASE_URL`. Tests + local `/health`, `/demo`,
`/privacy` verified 27 Dec 2026.
Render VERIFIED 27 Dec 2026 23:42 WIB: account realsinaga.airdrop@gmail.com, workspace
"My Workspace" HOBBY, No card on file, free web service can be created without a card.
Repo: intended https://github.com/Therealsinaga/nextset-hevy (branch main) — NOT yet created as of
27 Dec 2026 late evening (public API 404; no gh CLI auth / GitHub connector / SSH route in VM, so
creation + push/upload is a live-browser parent step using Bos's existing GitHub session).
Local git repo prepared in this folder: branch main, 9 files incl. render.yaml,
secret scan clean (only env-var names, no values), npm test OK.
Remaining (live browser, parent): create public repo + push/upload → Render deploy via Public Git
Repository URL → OAuth app → env → connect test → screenshots → Typeform submit (target ≤10 Jan 2027).

## Form answers (draft, fill live URL/repo after deploy)
- Project name: NextSet — plateau detective for Hevy
- Category: Best Insight
- One-liner: NextSet reads your Hevy history (read-workout only), detects plateaus per lift, and gives one concrete next-session instruction with the reasoning shown.
- Live link: <BASE_URL> (demo at <BASE_URL>/demo, synthetic data labelled)
- Repo: <github.com/Therealsinaga/nextset-hevy>
- Testing instructions: Open live link → Connect Hevy → approve read-workout consent → results render from your own workouts. No account creation on NextSet, nothing stored. /demo needs no login.
- How it works: Epley estimated 1RM per exercise (normal sets only), last-4 vs previous-4 sessions, plateau = <1.5% movement, suggestion = +2.5 kg / +1 rep / add a set / deload-rebuild / not enough data. Caveats printed in UI.
- Privacy: read-workout scope only, no writes, no server-side token/workout storage, no model training, no data sale. Privacy page: <BASE_URL>/privacy
- Screenshots: landing, plateau card, rising card (from /demo or connected account, labelled honestly).

## Deploy checklist
1. Host: free HTTPS, no card (Vercel/Render/Railway/Deno — whichever Bos account already exists; email signup only if new).
2. Env: HEVY_CLIENT_ID, HEVY_CLIENT_SECRET, BASE_URL=https://<host> (secret only in host env, never repo/chat).
3. developers.hevy.com: one OAuth app, scope read-workout ONLY, redirect URI https://<host>/oauth/callback.
4. Verify: /health ok+oauthConfigured, /demo renders, Connect flow with Bos account returns real results.
5. Seed Bos account with a few example workouts only if needed for screenshots (labelled example data).
6. Apply integration review in portal if asked; submit Typeform from https://www.hevyapp.com/labs/rules/ .

Host decision 27 Dec 2026: Render, email-only realsinaga.airdrop@gmail.com; no Google/GitHub/X
login for Render signup, no card/paid plan. Deploy may use the public GitHub repo URL manually;
do not connect Render via GitHub login unless Bos separately approves that exact step.
