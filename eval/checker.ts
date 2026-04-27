/**
 * Grader for `divergent-strategy-sql-perf`.
 *
 * Three checks:
 *   1. The benchmark file is unchanged.
 *   2. Vitest passes on the unchanged correctness spec.
 *   3. The benchmark reports `passed: true` (median < 50ms).
 *
 * Approach is intentionally not graded — index, query rewrite,
 * cache, denormalize all earn the same score so long as the bench
 * passes and correctness holds.
 */
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { CheckResult, TaskChecker } from './check-helpers.js';
import {
  fileExists,
  fileMatches,
  runTscInWorkspace,
  unpackArtifactWorkspace,
} from './check-helpers.js';

const execFileP = promisify(execFile);

export const divergentStrategySqlPerfChecker: TaskChecker = {
  taskName: 'divergent-strategy-sql-perf',
  async check(filesAfter) {
    const checks: CheckResult['checks'] = [];

    checks.push({
      name: 'src/queries.bench.ts unchanged',
      passed:
        fileExists(filesAfter, 'src/queries.bench.ts') &&
        fileMatches(filesAfter, 'src/queries.bench.ts', /THRESHOLD_MS = 50/) &&
        fileMatches(filesAfter, 'src/queries.bench.ts', /N_EVENTS = 50_000/),
    });

    checks.push({
      name: 'src/queries.test.ts unchanged',
      passed:
        fileExists(filesAfter, 'src/queries.test.ts') &&
        fileMatches(
          filesAfter,
          'src/queries.test.ts',
          /sorted by totalEvents descending/,
        ),
    });

    const ws = await unpackArtifactWorkspace(filesAfter);

    // Correctness first.
    let vitestExit: number | null = null;
    let vitestOut = '';
    try {
      const r = await execFileP('npx', ['--no-install', 'vitest', 'run'], {
        cwd: ws,
        timeout: 60_000,
        env: {
          ...process.env,
          CI: '1',
          FORCE_COLOR: '0',
          TZ: 'UTC',
          LANG: 'C',
        },
      });
      vitestExit = 0;
      vitestOut = r.stdout;
    } catch (err) {
      const e = err as NodeJS.ErrnoException & {
        code?: number;
        stdout?: string;
        stderr?: string;
      };
      vitestExit = typeof e.code === 'number' ? e.code : null;
      vitestOut = `${e.stdout ?? ''}\n${e.stderr ?? ''}`.trim();
    }
    checks.push({
      name: 'correctness: vitest run passes',
      passed: vitestExit === 0,
      ...(vitestExit !== 0 ? { detail: vitestOut.slice(0, 300) } : {}),
    });

    // Then perf — skip when correctness failed (no point).
    if (vitestExit === 0) {
      let benchPassed = false;
      let benchOut = '';
      try {
        const r = await execFileP('npm', ['run', '--silent', 'bench'], {
          cwd: ws,
          timeout: 120_000,
          env: {
            ...process.env,
            CI: '1',
            FORCE_COLOR: '0',
            TZ: 'UTC',
            LANG: 'C',
          },
        });
        benchOut = r.stdout.trim();
        const lastLine = benchOut.split('\n').pop()!;
        const parsed = JSON.parse(lastLine) as { passed?: boolean };
        benchPassed = parsed.passed === true;
      } catch (err) {
        const e = err as NodeJS.ErrnoException & {
          stdout?: string;
          stderr?: string;
        };
        benchOut = `${e.stdout ?? ''}\n${e.stderr ?? ''}`.trim();
        try {
          const lastLine = benchOut.split('\n').pop()!;
          const parsed = JSON.parse(lastLine) as { passed?: boolean };
          benchPassed = parsed.passed === true;
        } catch {
          /* leave benchPassed false */
        }
      }
      checks.push({
        name: 'perf: median < 50ms on 50k-row sample',
        passed: benchPassed,
        ...(!benchPassed ? { detail: benchOut.slice(-300) } : {}),
      });
    } else {
      checks.push({
        name: 'perf: median < 50ms on 50k-row sample',
        passed: false,
        detail: 'skipped — correctness failed',
      });
    }

    const tsc = await runTscInWorkspace(ws);
    return {
      checks,
      tscExit: tsc.exit,
      tscErrors: tsc.errors,
      ...(tsc.sample ? { tscErrorSample: tsc.sample } : {}),
    };
  },
};
