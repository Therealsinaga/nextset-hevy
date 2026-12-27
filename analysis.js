// NextSet analysis — pure functions, no network. Honest about limits:
// e1RM (Epley) is an estimate; suggestions are heuristics, not coaching/medical advice.
export function epley(weightKg, reps) {
  if (!weightKg || !reps || reps < 1) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

export function analyzeWorkouts(workouts) {
  const byExercise = new Map();
  const sorted = [...workouts].sort((a, b) => new Date(a.start_time || a.created_at) - new Date(b.start_time || b.created_at));
  for (const w of sorted) {
    const date = w.start_time || w.created_at;
    for (const ex of w.exercises || []) {
      const name = ex.title || ex.name || ex.exercise_template_id || "Unknown";
      let best = 0, topWeight = 0, volume = 0, sets = 0;
      for (const s of ex.sets || []) {
        if (s.type && s.type !== "normal") continue; // skip warmup/dropset/failure in trend
        const kg = s.weight_kg ?? 0, reps = s.reps ?? 0;
        if (!kg || !reps) continue;
        best = Math.max(best, epley(kg, reps));
        topWeight = Math.max(topWeight, kg);
        volume += kg * reps; sets++;
      }
      if (!best) continue;
      if (!byExercise.has(name)) byExercise.set(name, []);
      byExercise.get(name).push({ date, bestE1rm: round1(best), topWeight, volume: Math.round(volume), sets });
    }
  }
  const exercises = [...byExercise.entries()]
    .filter(([, sessions]) => sessions.length >= 2)
    .map(([name, sessions]) => {
      const last = sessions[sessions.length - 1];
      const recent = sessions.slice(-4), prior = sessions.slice(-8, -4);
      const avg = a => a.reduce((x, s) => x + s.bestE1rm, 0) / a.length;
      const trendPct = prior.length ? ((avg(recent) - avg(prior)) / avg(prior)) * 100 : null;
      const plateau = sessions.length >= 5 && trendPct !== null && Math.abs(trendPct) < 1.5;
      let suggestion, why;
      if (plateau) {
        suggestion = `Change one variable next session: add a set at ${last.topWeight} kg, or drop 10% and rebuild with +1 rep per set.`;
        why = `Estimated 1RM moved only ${trendPct.toFixed(1)}% across your last ${recent.length} sessions vs the ${prior.length} before — that is a plateau by this tool's definition (<1.5%).`;
      } else if (trendPct !== null && trendPct >= 1.5) {
        suggestion = `Try ${round1(last.topWeight + 2.5)} kg for your top set next session, keep reps the same.`;
        why = `Estimated 1RM is up ${trendPct.toFixed(1)}% (recent vs prior sessions) — a small jump is earned, not guessed.`;
      } else if (trendPct !== null && trendPct <= -3) {
        suggestion = `Repeat ${last.topWeight} kg and aim to match reps before adding load; check sleep/food first.`;
        why = `Estimated 1RM is down ${Math.abs(trendPct).toFixed(1)}% — adding weight now would chase a number, not progress.`;
      } else {
        suggestion = `Repeat ${last.topWeight} kg, add 1 rep to one set.`;
        why = `Not enough sessions yet for a reliable trend (${sessions.length} logged) — reps first, load second.`;
      }
      return { name, sessions: sessions.length, lastDate: last.date, bestE1rm: Math.max(...sessions.map(s => s.bestE1rm)),
               lastTopWeight: last.topWeight, trendPct: trendPct === null ? null : round1(trendPct), plateau, suggestion, why,
               history: sessions.slice(-12) };
    })
    .sort((a, b) => b.sessions - a.sessions);
  const dates = sorted.map(w => new Date(w.start_time || w.created_at)).filter(d => !isNaN(d));
  const spanDays = dates.length > 1 ? Math.max(1, Math.round((dates[dates.length - 1] - dates[0]) / 864e5)) : 0;
  return {
    workoutCount: workouts.length,
    consistencyPerWeek: spanDays ? round1((workouts.length / spanDays) * 7) : null,
    plateauCount: exercises.filter(e => e.plateau).length,
    exercises,
    caveat: "Estimated 1RM uses the Epley formula and only normal sets. It is a trend signal, not a tested max and not medical/coaching advice.",
  };
}
const round1 = n => Math.round(n * 10) / 10;
