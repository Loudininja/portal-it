export interface CalendarEvent {
  title: string;
  kind: 'meeting' | 'delivery';
}

export type EventsByDay = Record<string, CalendarEvent[]>;

export interface UpcomingEvent {
  date: Date;
  title: string;
}

const DAYS_IN_WEEK = 7;

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const startOfMonth = (date: Date, offset = 0) =>
  new Date(date.getFullYear(), date.getMonth() + offset, 1);

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export const toKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

export function fromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function monthGrid(month: Date): Date[] {
  const lead = startOfMonth(month).getDay();
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const weeks = Math.ceil((lead + length) / DAYS_IN_WEEK);
  const first = addDays(startOfMonth(month), -lead);
  return Array.from({ length: weeks * DAYS_IN_WEEK }, (_, index) => addDays(first, index));
}

export function addEvent(events: EventsByDay, key: string, event: CalendarEvent): EventsByDay {
  return { ...events, [key]: [...(events[key] ?? []), event] };
}

export function upcomingEvents(events: EventsByDay, today: Date, limit: number): UpcomingEvent[] {
  const start = startOfDay(today);
  return Object.entries(events)
    .flatMap(([key, items]) => items.map(({ title }) => ({ date: fromKey(key), title })))
    .filter(({ date }) => date >= start)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, limit);
}
