import { Part, Wird } from '../../../core/wird-store';
import { countsInCurrentCycle, wirdPhase } from '../../../core/wird-cycle';

/** What the person took last time for this wird, or null the first time. */
export function usualQuantity(wirdId: string, parts: readonly Part[]): number | null {
  const own = parts.filter((part) => part.wirdId === wirdId);
  if (!own.length) return null;
  return own.reduce(
    (last, part) => ((part.createdAt ?? '') > (last.createdAt ?? '') ? part : last),
    own[0],
  ).quantity;
}

/** True while the person has taken nothing in the current cycle of an open wird. */
export function awaitsMe(
  wird: Wird,
  parts: readonly Part[],
  available: number,
  completed: number,
  today: string,
): boolean {
  return (
    available > 0 &&
    wirdPhase(wird, completed, today).kind === 'open' &&
    !parts.some(
      (part) => part.wirdId === wird.id && countsInCurrentCycle(wird, part.createdAt, today),
    )
  );
}

function isFriday(today: string): boolean {
  return new Date(today + 'T00:00:00Z').getUTCDay() === 5;
}

/**
 * The recurring wird to offer first: one already joined and not done in this cycle.
 * On Fridays the Friday wird wins; otherwise the one joined most often.
 */
export function pickDailyWird(
  awaiting: readonly Wird[],
  parts: readonly Part[],
  today: string,
): Wird | null {
  const habit = (wird: Wird) => parts.filter((part) => part.wirdId === wird.id).length;
  const friday = (wird: Wird) => (isFriday(today) && wird.recurrence === 'Chaque vendredi' ? 1 : 0);
  const known = awaiting.filter((wird) => wird.recurrence !== 'Une fois' && habit(wird) > 0);
  return [...known].sort((a, b) => friday(b) - friday(a) || habit(b) - habit(a))[0] ?? null;
}
