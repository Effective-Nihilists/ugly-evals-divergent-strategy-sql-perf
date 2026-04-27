# divergent-strategy-sql-perf

A coding-agent eval task from [ugly-studio](https://github.com/Effective-Nihilists). The `main` branch is the starting state — the same fixture an agent sees on turn 0.

**Kind:** `bug-fix`  •  **Tags:** `perf`, `tournament-discriminator`, `multi-strategy`

## Prompt

> Production users report the dashboard query at `src/queries.ts → topActiveUsers()` is slow (~2s on the 50k-row sample). Make it fast.
> 
> There are several legitimate strategies — pick the one that fits this codebase best:
>   - add an index helper to the in-memory store
>   - rewrite the query to avoid the per-user inner loop
>   - precompute / cache the activity counts
>   - or any other approach that brings the benchmark under 50ms
> 
> Run `npm run bench` to see the current latency. The benchmark's acceptance threshold is 50ms on the 50k-row sample. Don't modify `src/queries.test.ts` or the benchmark file — only the implementation.

## Success criteria

src/queries.ts → topActiveUsers() returns the same result as before (verified by src/queries.test.ts which must pass unchanged). The benchmark `npm run bench` reports < 50ms median over 5 runs on the 50k-row sample. The benchmark file (src/queries.bench.ts) and the test file are unchanged — only the implementation changes.

## Budget

- Max turns: 25
- Max cost (USD): 1.5
- Timeout: 600s

## Branches

Each eval run pushes a branch named `<model-slug>-<unix-timestamp>` (e.g. `opus-4-7-1745764987`, `auto-1745765012`). Diff any branch against `main` to see what that model produced.

## Local run

```bash
npm install
npm test  # if defined — see package.json
```

## Grading

If `eval/check.ts` exists, the eval harness runs it after the agent finishes. It returns a deterministic pass/fail scorecard.
