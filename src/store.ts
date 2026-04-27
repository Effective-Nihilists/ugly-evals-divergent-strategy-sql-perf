/**
 * Tiny in-memory data store. Two tables: users and events. The
 * tournament task asks the agent to make a query against this fast.
 *
 * The agent is free to add helpers here (indexes, denormalized
 * fields) — the grader cares about the benchmark threshold, not the
 * approach.
 */

export interface User {
  id: string;
  name: string;
}

export interface Event {
  userId: string;
  ts: number;
  kind: 'view' | 'click' | 'submit';
}

export const users: User[] = [];
export const events: Event[] = [];

interface Counts {
  total: number;
  submits: number;
}

let _activityIndex: Map<string, Counts> | null = null;

function _buildActivityIndex(): Map<string, Counts> {
  const map = new Map<string, Counts>();
  for (const e of events) {
    let c = map.get(e.userId);
    if (!c) {
      c = { total: 0, submits: 0 };
      map.set(e.userId, c);
    }
    c.total += 1;
    if (e.kind === 'submit') c.submits += 1;
  }
  return map;
}

export function getActivityIndex(): Map<string, Counts> {
  if (!_activityIndex) _activityIndex = _buildActivityIndex();
  return _activityIndex;
}

export function clearActivityIndex(): void {
  _activityIndex = null;
}

export function seed(numUsers: number, numEvents: number, rng: () => number): void {
  users.length = 0;
  events.length = 0;
  _activityIndex = null;
  for (let i = 0; i < numUsers; i++) {
    users.push({ id: `u_${i}`, name: `user-${i}` });
  }
  for (let i = 0; i < numEvents; i++) {
    const userIdx = Math.floor(rng() * numUsers);
    const ts = i;
    const kindRoll = rng();
    const kind: Event['kind'] =
      kindRoll < 0.5 ? 'view' : kindRoll < 0.85 ? 'click' : 'submit';
    events.push({
      userId: users[userIdx]!.id,
      ts,
      kind,
    });
  }
}
