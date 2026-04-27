/**
 * Perf benchmark for `topActiveUsers`. Acceptance threshold: <50ms
 * median over 5 runs on the 50k-row sample. The grader runs this
 * file via `npm run bench` (which exec's `tsx`).
 *
 * Don't modify this file in the agent's solution — only the
 * implementation under src/queries.ts (or store.ts) should change.
 */

import { topActiveUsers } from './queries.js';
import { seed } from './store.js';

function deterministicRng(seedValue: number): () => number {
  let state = seedValue;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

const N_USERS = 1_000;
const N_EVENTS = 50_000;
const RUNS = 5;
const THRESHOLD_MS = 50;

seed(N_USERS, N_EVENTS, deterministicRng(7));

const samples: number[] = [];
for (let i = 0; i < RUNS; i++) {
  const t0 = performance.now();
  topActiveUsers(20);
  samples.push(performance.now() - t0);
}
samples.sort((a, b) => a - b);
const median = samples[Math.floor(samples.length / 2)]!;
const min = samples[0]!;
const max = samples[samples.length - 1]!;
const passed = median < THRESHOLD_MS;

console.log(
  JSON.stringify({
    runs: RUNS,
    medianMs: median.toFixed(2),
    minMs: min.toFixed(2),
    maxMs: max.toFixed(2),
    thresholdMs: THRESHOLD_MS,
    passed,
  }),
);

if (!passed) {
  // Non-zero exit so the grader's execFile catches the failure.
  process.exitCode = 1;
}
