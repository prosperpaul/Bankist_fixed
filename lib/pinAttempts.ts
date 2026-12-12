// Wrong-passcode limit shared by every route that checks the signed-in
// user's passcode (verify-pin, change-pin). Sharing it matters: with separate
// counters, someone could keep guessing on one route after the other locks.
//
// 3 wrong tries pause checks for that user for 5 minutes. Kept in server
// memory for now, so it resets when the server restarts.

const MAX_ATTEMPTS = 3;
const LOCK_MS = 5 * 60 * 1000;
const attempts = new Map<string, { count: number; lockedUntil: number }>();

/** Seconds until the user may try again, or 0 if they're not locked. */
export function lockedFor(userId: string): number {
  const entry = attempts.get(userId);
  if (!entry || entry.lockedUntil <= Date.now()) return 0;
  return Math.ceil((entry.lockedUntil - Date.now()) / 1000);
}

export function clearAttempts(userId: string) {
  attempts.delete(userId);
}

/** Count a wrong try. Returns what to tell the user. */
export function recordFailure(userId: string): { locked: true; retryAfter: number } | { locked: false; attemptsLeft: number } {
  const entry = attempts.get(userId);
  const count = (entry && entry.lockedUntil === 0 ? entry.count : 0) + 1;
  if (count >= MAX_ATTEMPTS) {
    attempts.set(userId, { count, lockedUntil: Date.now() + LOCK_MS });
    return { locked: true, retryAfter: LOCK_MS / 1000 };
  }
  attempts.set(userId, { count, lockedUntil: 0 });
  return { locked: false, attemptsLeft: MAX_ATTEMPTS - count };
}
