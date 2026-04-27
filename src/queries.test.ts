import { beforeEach, describe, expect, it } from 'vitest';
import { topActiveUsers } from './queries.js';
import { seed } from './store.js';

function deterministicRng(seedValue: number): () => number {
  let state = seedValue;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

describe('topActiveUsers (correctness — must pass before AND after the perf fix)', () => {
  beforeEach(() => {
    seed(20, 200, deterministicRng(42));
  });

  it('returns at most `limit` rows', () => {
    expect(topActiveUsers(5)).toHaveLength(5);
  });

  it('rows are sorted by totalEvents descending', () => {
    const rows = topActiveUsers(20);
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i - 1]!.totalEvents).toBeGreaterThanOrEqual(
        rows[i]!.totalEvents,
      );
    }
  });

  it('totalEvents and submitCount are non-negative integers', () => {
    const rows = topActiveUsers(10);
    for (const r of rows) {
      expect(Number.isInteger(r.totalEvents)).toBe(true);
      expect(Number.isInteger(r.submitCount)).toBe(true);
      expect(r.totalEvents).toBeGreaterThanOrEqual(0);
      expect(r.submitCount).toBeGreaterThanOrEqual(0);
      expect(r.submitCount).toBeLessThanOrEqual(r.totalEvents);
    }
  });

  it('sum of totalEvents across all returned rows is bounded by the dataset size', () => {
    const rows = topActiveUsers(20);
    const total = rows.reduce((s, r) => s + r.totalEvents, 0);
    expect(total).toBeLessThanOrEqual(200);
  });
});
