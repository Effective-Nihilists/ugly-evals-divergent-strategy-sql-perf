/**
 * Slow query — the tournament asks the agent to make this fast.
 *
 * The naive implementation walks every user, then walks every event
 * to count actions, then sorts. That's O(U*E) which is the bottleneck.
 *
 * The agent is free to pick any approach (index, single-pass count,
 * cached aggregate) as long as the result shape is identical and the
 * benchmark passes under 50ms on the 50k-row sample.
 */

import { events, users, type Event } from './store.js';

export interface TopActiveRow {
  userId: string;
  name: string;
  totalEvents: number;
  submitCount: number;
}

export function topActiveUsers(limit: number): TopActiveRow[] {
  // Single pass over events to accumulate per-user counts (O(U+E) vs O(U*E)).
  const totals = new Map<string, { total: number; submits: number }>();
  for (const e of events) {
    let counts = totals.get(e.userId);
    if (!counts) {
      counts = { total: 0, submits: 0 };
      totals.set(e.userId, counts);
    }
    counts.total += 1;
    if (e.kind === 'submit') counts.submits += 1;
  }

  const rows: TopActiveRow[] = users.map(u => {
    const c = totals.get(u.id) ?? { total: 0, submits: 0 };
    return { userId: u.id, name: u.name, totalEvents: c.total, submitCount: c.submits };
  });
  rows.sort((a, b) => b.totalEvents - a.totalEvents);
  return rows.slice(0, limit);
}

// Re-export type so consumers don't need to know about store internals.
export type { Event };
