import { createEvents } from '../data';
import {
  addEvent,
  fromKey,
  monthGrid,
  startOfMonth,
  toKey,
  type CalendarEvent,
  type EventsByDay,
} from '../domain/calendar';
import { read, write } from '../storage';
import { $, $$, escapeHtml } from '../ui/dom';
import type { Page } from './page';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let month = startOfMonth(new Date());

const loadEvents = () => read<EventsByDay>('events', createEvents(new Date()));
const longDate = (date: Date) =>
  date.toLocaleDateString('en-US', { day: 'numeric', month: 'long' });

function dayTemplate(date: Date, events: CalendarEvent[]): string {
  const key = toKey(date);
  const classes = [
    'day',
    date.getMonth() !== month.getMonth() && 'is-outside',
    key === toKey(new Date()) && 'is-today',
  ];
  const items = events.map(
    ({ title, kind }) => `<span class="event ${kind}">${escapeHtml(title)}</span>`,
  );
  return `<button class="${classes.filter(Boolean).join(' ')}" data-day="${key}" aria-label="${longDate(date)}, events: ${events.length}"><i>${date.getDate()}</i>${items.join('')}</button>`;
}

function askEvent(key: string, refresh: () => void): void {
  const dialog = $<HTMLDialogElement>('#event-dialog');
  $('#event-date').textContent = longDate(fromKey(key));
  $<HTMLFormElement>('#event-form').reset();
  dialog.returnValue = '';
  dialog.onclose = () => {
    const title = $<HTMLInputElement>('#event-title').value.trim();
    if (dialog.returnValue !== 'save' || !title) return;
    const kind = $<HTMLSelectElement>('#event-kind').value as CalendarEvent['kind'];
    write('events', addEvent(loadEvents(), key, { title, kind }));
    refresh();
    $(`[data-day="${key}"]`).focus();
  };
  dialog.showModal();
}

export const calendar: Page = {
  render() {
    const events = loadEvents();
    const title = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const days = monthGrid(month).map((date) => dayTemplate(date, events[toKey(date)] ?? []));
    return `<div class="page-header">
      <div><h1>${title}</h1><p>Click a day to add an event.</p></div>
      <div class="button-row">
        <button class="button ghost" data-month="-1">Previous</button>
        <button class="button ghost" data-month="0">Today</button>
        <button class="button ghost" data-month="1">Next</button>
      </div>
    </div>
    <div class="month">${WEEKDAYS.map((name) => `<b>${name}</b>`).join('')}${days.join('')}</div>`;
  },
  mount(refresh) {
    for (const button of $$('[data-month]')) {
      button.addEventListener('click', () => {
        const offset = Number(button.dataset.month);
        month = offset ? startOfMonth(month, offset) : startOfMonth(new Date());
        refresh();
        $(`[data-month="${offset}"]`).focus();
      });
    }
    for (const button of $$('[data-day]')) {
      button.addEventListener('click', () => askEvent(button.dataset.day ?? '', refresh));
    }
  },
};
