// NextSet for Hevy Labs — zero-dependency Node server.
// OAuth (read-workout only) per https://developers.hevy.com/authentication
// Env: HEVY_CLIENT_ID, HEVY_CLIENT_SECRET, BASE_URL (public https origin), PORT
// No tokens are stored server-side beyond the request; no user data is persisted or used for training.
import http from "node:http";
import crypto from "node:crypto";
import { analyzeWorkouts } from "./analysis.js";

const { HEVY_CLIENT_ID, HEVY_CLIENT_SECRET, PORT = 3000 } = process.env;
const BASE_URL = (process.env.BASE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000").replace(/\/$/, "");
// Signed state (stateless: works on serverless/multi-instance hosts, no storage)
const signState = () => { const n = crypto.randomUUID(); const sig = crypto.createHmac("sha256", HEVY_CLIENT_SECRET || "dev").update(n).digest("hex").slice(0,32); return `${n}.${sig}`; };
const validState = (st) => { if (!st || !st.includes(".")) return false; const [n, sig] = st.split("."); const exp = crypto.createHmac("sha256", HEVY_CLIENT_SECRET || "dev").update(n).digest("hex").slice(0,32); return sig.length===exp.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp)); };

const page = (body) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NextSet — plateau detective for Hevy</title>
<style>body{font-family:system-ui;max-width:760px;margin:40px auto;padding:0 16px;line-height:1.5;color:#111}
.card{border:1px solid #ddd;border-radius:12px;padding:16px;margin:12px 0}.plateau{border-color:#e67e22}
a.btn{display:inline-block;background:#111;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none}
small{color:#555} .bar{height:8px;background:#eee;border-radius:4px}.bar i{display:block;height:8px;background:#2d9d5f;border-radius:4px}</style>
<h1>NextSet</h1><p>Your Hevy history already knows whether to add weight. NextSet reads it (read-only),
finds plateaus, and tells you exactly what to do next session — with the reasoning shown.</p>${body}`;

function render(result, demo) {
  const cards = result.exercises.slice(0, 12).map(e => {
    const max = Math.max(...e.history.map(h => h.bestE1rm), 1);
    const bars = e.history.map(h => `<div class="bar" title="${h.date} e1RM ${h.bestE1rm}kg"><i style="width:${Math.round(h.bestE1rm / max * 100)}%"></i></div>`).join("");
    return `<div class="card${e.plateau ? " plateau" : ""}"><h3>${esc(e.name)} ${e.plateau ? "· PLATEAU" : ""}</h3>
    <p>${e.sessions} sessions · best est. 1RM <b>${e.bestE1rm} kg</b> · last top set ${e.lastTopWeight} kg
    ${e.trendPct === null ? "" : `· trend ${e.trendPct > 0 ? "+" : ""}${e.trendPct}%`}</p>${bars}
    <p><b>Next session:</b> ${esc(e.suggestion)}</p><small>${esc(e.why)}</small></div>`;
  }).join("");
  return page(`${demo ? "<p><b>Demo mode — synthetic sample data, clearly not a real user.</b> Connect Hevy for your own.</p>" : ""}
  <p>${result.workoutCount} workouts analysed · ${result.consistencyPerWeek ?? "—"} sessions/week · ${result.plateauCount} plateau(s) found</p>
  ${cards || "<p>Not enough logged sessions yet — log at least 2 sessions of the same exercise.</p>"}
  <small>${esc(result.caveat)} NextSet never writes to your Hevy account and stores nothing.</small>`);
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function fetchWorkouts(token) {
  const all = [];
  for (let p = 1; p <= 10; p++) { // pageSize caps at 10; 100 most recent workouts
    const r = await fetch(`https://api.hevyapp.com/v1/workouts?page=${p}&pageSize=10`,
      { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(`Hevy API ${r.status}`);
    const j = await r.json();
    const batch = j.workouts || j.data || [];
    all.push(...batch);
    if (batch.length < 10) break;
  }
  return all;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, BASE_URL);
  res.setHeader("content-type", "text/html; charset=utf-8");
  try {
    if (url.pathname === "/") {
      const state = signState();
      const auth = `https://hevy.com/oauth/authorize?client_id=${HEVY_CLIENT_ID}&redirect_uri=${encodeURIComponent(BASE_URL + "/oauth/callback")}&state=${state}`;
      return res.end(page(HEVY_CLIENT_ID
        ? `<p><a class="btn" href="${auth}">Connect Hevy (read-only)</a> &nbsp;<a href="/demo">See demo</a></p>`
        : `<p>OAuth not configured yet (HEVY_CLIENT_ID missing). <a href="/demo">See demo</a></p>`));
    }
    if (url.pathname === "/demo") return res.end(render(analyzeWorkouts(demoData()), true));
    if (url.pathname === "/oauth/callback") {
      const { code, state } = Object.fromEntries(url.searchParams);
      if (!code || !validState(state)) { res.statusCode = 400; return res.end(page("<p>Invalid OAuth state. <a href='/'>Retry</a></p>")); }
      const tr = await fetch("https://hevy.com/api/token", { method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ grant_type: "authorization_code", code,
          client_id: HEVY_CLIENT_ID, client_secret: HEVY_CLIENT_SECRET, redirect_uri: BASE_URL + "/oauth/callback" }) });
      if (!tr.ok) throw new Error(`Token exchange ${tr.status}`);
      const { access_token } = await tr.json();
      return res.end(render(analyzeWorkouts(await fetchWorkouts(access_token)), false));
    }
    if (url.pathname === "/health") { res.setHeader("content-type","application/json"); return res.end(JSON.stringify({ok:true,oauthConfigured:!!HEVY_CLIENT_ID})); }
    if (url.pathname === "/privacy") return res.end(page("<h2>Privacy</h2><p>NextSet requests the read-workout scope only. It never writes to your Hevy account, stores no tokens or workout data server-side, sells nothing, and trains no models on your data. Analysis happens in the request that follows your consent and is then discarded.</p>"));
    res.statusCode = 404; res.end(page("<p>Not found.</p>"));
  } catch (e) { res.statusCode = 500; res.end(page(`<p>Something failed: ${esc(e.message)}. <a href="/">Retry</a></p>`)); }
}).listen(PORT, () => console.log(`NextSet on ${BASE_URL} (port ${PORT})`));

function demoData() { // synthetic, labelled in UI; only for /demo
  const mk = (d, bench, squat) => ({ start_time: d, exercises: [
    { title: "Bench Press (Barbell)", sets: [{ type: "normal", weight_kg: bench, reps: 5 }, { type: "normal", weight_kg: bench, reps: 5 }] },
    { title: "Squat (Barbell)", sets: [{ type: "normal", weight_kg: squat, reps: 5 }] }] });
  return [mk("2026-11-02", 80, 100), mk("2026-11-09", 82.5, 105), mk("2026-11-16", 85, 110), mk("2026-11-23", 85, 115),
          mk("2026-11-30", 85, 120), mk("2026-12-07", 85, 125), mk("2026-12-14", 85, 130), mk("2026-12-21", 85, 135)];
}
