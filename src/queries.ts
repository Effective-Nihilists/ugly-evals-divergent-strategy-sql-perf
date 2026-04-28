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
  const totals = new Map<string, { total: number; submits: number }>();
  for (const e of events) {
    let bucket = totals.get(e.userId);
    if (!bucket) {
      bucket = { total: 0, submits: 0 };
      totals.set(e.userId, bucket);
    }
    bucket.total += 1;
    if (e.kind === 'submit') bucket.submits += 1;
  }
  const userMap = new Map(users.map(u => [u.id, u.name]));
  const rows: TopActiveRow[] = [];
  for (const [userId, counts] of totals) {
    const name = userMap.get(userId);
    if (name !== undefined) {
      rows.push({
        userId,
        name,
        totalEvents: counts.total,
        submitCount: counts.submits,
      });
    }
  }
  rows.sort((a, b) => b.totalEvents - a.totalEvents);
  return rows.slice(0, limit);
}

// Re-export type so consumers don't need to know about store internals.
export type { Event };
