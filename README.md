# NextSet — plateau detective for Hevy

**Hevy Labs category: Best Insight** (also eligible for Staff Favorite / Community Choice automatically).

Your Hevy history already knows whether to add weight. NextSet reads it (OAuth, `read-workout` only),
estimates 1RM per exercise (Epley, normal sets only), compares your last 4 sessions against the 4 before,
flags plateaus (<1.5% movement), and gives one concrete next-session instruction per lift — with the
reasoning shown, including when the honest answer is "not enough data yet" or "don't add weight".

## Why it fits the Insight criteria
- **Sound reasoning, honest limits:** trend window, plateau definition and Epley caveat are printed in the UI.
- **Actionable:** every card ends in a decision for the next session (+2.5 kg / +1 rep / add a set / deload-rebuild).
- **Real data:** judges connect their own Hevy account; nothing is mocked in the connected flow.
  `/demo` uses synthetic data and is labelled as such in the UI.
- **Privacy:** read-only scope, no writes, no server-side storage of tokens or workout data, no model training.

## Run
```bash
HEVY_CLIENT_ID=... HEVY_CLIENT_SECRET=... BASE_URL=https://your-public-origin node server.js
node test/analysis.test.js
```
Create the OAuth app at developers.hevy.com with redirect URI `$BASE_URL/oauth/callback` and scope `read-workout`.
Zero dependencies (Node ≥18). Hevy Pro is not required to create an integration during Hevy Labs.

## Status (25 Dec 2026)
Prototype built and locally tested (analysis tests + demo render). NOT yet registered/deployed:
needs Hevy account (email) + developer-portal OAuth app + public HTTPS host + Typeform submission
before **17 Jan 2027 14:59 WIB**. See ../LEDGER.md.
