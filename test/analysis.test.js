import assert from "node:assert";
import { epley, analyzeWorkouts } from "../analysis.js";
assert.equal(epley(100, 1), 100);
assert.ok(Math.abs(epley(80, 5) - 93.3) < 0.1);
const mk = (d, kg) => ({ start_time: d, exercises: [{ title: "Bench", sets: [
  { type: "warmup", weight_kg: 200, reps: 1 }, { type: "normal", weight_kg: kg, reps: 5 }] }] });
const flat = analyzeWorkouts([mk("2026-11-01", 80), mk("2026-11-08", 80), mk("2026-11-15", 80),
  mk("2026-11-22", 80), mk("2026-11-29", 80), mk("2026-12-06", 80), mk("2026-12-13", 80), mk("2026-12-20", 80)]);
assert.equal(flat.exercises[0].plateau, true, "flat bench = plateau, warmup ignored");
const up = analyzeWorkouts([mk("2026-11-01", 60), mk("2026-11-08", 62.5), mk("2026-11-15", 65), mk("2026-11-22", 67.5),
  mk("2026-11-29", 70), mk("2026-12-06", 72.5), mk("2026-12-13", 75), mk("2026-12-20", 77.5)]);
assert.equal(up.exercises[0].plateau, false);
assert.match(up.exercises[0].suggestion, /80 kg/);
console.log("analysis tests OK");
