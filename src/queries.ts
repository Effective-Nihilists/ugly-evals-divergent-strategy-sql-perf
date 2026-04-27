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
  const totals = new Map<string, number>();
  const submits = new Map<string, number>();
  for (const e of events) {
    totals.set(e.userId, (totals.get(e.userId) || 0) + 1);
    if (e.kind === 'submit') {
      submits.set(e.userId, (submits.get(e.userId) || 0) + 1);
    }
  }
  const rows: TopActiveRow[] = [];
  for (const u of users) {
    rows.push({
      userId: u.id,
      name: u.name,
      totalEvents: totals.get(u.id) || 0,
      submitCount: submits.get(u.id) || 0,
    });
  }
  rows.sort((a, b) => b.totalEvents - a.totalEvents);
  return rows.slice(0, limit);
}

// Re-export type so consumers don't need to know about store internals.
export type { Event };
