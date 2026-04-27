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

export function seed(numUsers: number, numEvents: number, rng: () => number): void {
  users.length = 0;
  events.length = 0;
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
