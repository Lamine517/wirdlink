import { Part, Wird } from '../../../core/wird-store';
import { awaitsMe, pickDailyWird, usualQuantity } from './daily-wird';

const THURSDAY = '2026-12-31';
const FRIDAY = '2027-01-01';

function wird(id: string, recurrence: Wird['recurrence']): Wird {
  return {
    id,
    title: id,
    recurrence,
    visibility: 'public',
    target: 100,
    completed: 0,
    startDate: '2026-12-01',
  };
}
function part(wirdId: string, day: string, quantity = 10): Part {
  return {
    id: wirdId + day,
    wirdId,
    quantity,
    name: '',
    finished: true,
    createdAt: day + 'T10:00:00Z',
  };
}

describe('Daily wird', () => {
  const daily = wird('daily', 'Tous les jours');
  const friday = wird('friday', 'Chaque vendredi');

  it('remembers the last quantity whatever the order of the parts', () => {
    const parts = [part('daily', '2026-12-30', 30), part('daily', '2026-12-28', 5)];
    expect(usualQuantity('daily', parts)).toBe(30);
    expect(usualQuantity('daily', [...parts].reverse())).toBe(30);
    expect(usualQuantity('friday', parts)).toBeNull();
  });

  it('waits for the person until a part is taken in the current cycle', () => {
    expect(awaitsMe(daily, [part('daily', THURSDAY)], 50, 0, FRIDAY)).toBeTrue();
    expect(awaitsMe(daily, [part('daily', FRIDAY)], 50, 0, FRIDAY)).toBeFalse();
    expect(awaitsMe(daily, [], 0, 0, FRIDAY)).toBeFalse();
    expect(awaitsMe(daily, [], 50, 100, FRIDAY)).toBeFalse();
    expect(awaitsMe({ ...daily, startDate: '2027-02-01' }, [], 50, 0, FRIDAY)).toBeFalse();
  });

  it('puts the Friday wird first on Fridays and the most frequent one on other days', () => {
    const parts = [
      part('daily', '2026-12-28'),
      part('daily', '2026-12-29'),
      part('friday', '2026-12-18'),
    ];
    expect(pickDailyWird([daily, friday], parts, FRIDAY)?.id).toBe('friday');
    expect(pickDailyWird([friday, daily], parts, THURSDAY)?.id).toBe('daily');
  });

  it('offers neither an unknown wird nor a single reading', () => {
    const once = wird('once', 'Une fois');
    expect(pickDailyWird([daily], [], FRIDAY)).toBeNull();
    expect(pickDailyWird([once], [part('once', '2026-12-28')], FRIDAY)).toBeNull();
  });
});
