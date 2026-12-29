import { describe, expect, it } from 'vitest';
import {
  addDays,
  addEvent,
  fromKey,
  monthGrid,
  toKey,
  upcomingEvents,
} from '../src/domain/calendar';

describe('monthGrid', () => {
  it('fills whole weeks around the month', () => {
    const grid = monthGrid(new Date(2026, 11, 1));
    expect(grid).toHaveLength(35);
    expect(toKey(grid[0])).toBe('2026-11-29');
    expect(toKey(grid[34])).toBe('2027-1-2');
  });

  it('uses four, five or six weeks as needed', () => {
    expect(monthGrid(new Date(2026, 1, 10))).toHaveLength(28);
    expect(monthGrid(new Date(2026, 7, 10))).toHaveLength(42);
  });

  it('handles leap years', () => {
    expect(monthGrid(new Date(2028, 1, 1)).map(toKey)).toContain('2028-2-29');
  });
});

describe('events', () => {
  const today = new Date(2026, 11, 29, 16, 30);

  it('converts dates to keys and back', () => {
    expect(fromKey(toKey(today))).toEqual(new Date(2026, 11, 29));
  });

  it('adds an event without changing the original', () => {
    const events = {};
    const next = addEvent(events, '2026-12-29', { title: 'Demo', kind: 'meeting' });
    expect(next).toEqual({ '2026-12-29': [{ title: 'Demo', kind: 'meeting' }] });
    expect(events).toEqual({});
  });

  it('lists today and later in order, across the year change', () => {
    const at = (days: number) => toKey(addDays(today, days));
    const event = (title: string) => [{ title, kind: 'meeting' as const }];
    const events = { [at(5)]: event('Later'), [at(-1)]: event('Past'), [at(0)]: event('Today') };
    expect(upcomingEvents(events, today, 5).map((item) => item.title)).toEqual(['Today', 'Later']);
    expect(upcomingEvents(events, today, 1)).toHaveLength(1);
  });
});
