import { createEvents, createTasks, type Task } from '../data';
import { upcomingEvents } from '../domain/calendar';
import { greeting } from '../domain/session';
import { read, write } from '../storage';
import { $$, escapeHtml } from '../ui/dom';
import type { Page } from './page';

const UPCOMING_LIMIT = 5;
const loadTasks = () => read<Task[]>('tasks', createTasks());

function taskTemplate(task: Task, index: number): string {
  return `<li><label><input type="checkbox" data-task="${index}" ${task.done ? 'checked' : ''}><span>${escapeHtml(task.text)}</span></label></li>`;
}

function upcomingTemplate(): string {
  const today = new Date();
  const events = upcomingEvents(read('events', createEvents(today)), today, UPCOMING_LIMIT);
  if (!events.length) return '<p>Nothing scheduled. Add an event in the calendar.</p>';
  const rows = events.map(({ date, title }) => {
    const label = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    return `<li><span>${escapeHtml(title)}</span><small>${label}</small></li>`;
  });
  return `<ul class="list">${rows.join('')}</ul>`;
}

export const home: Page = {
  render: () => `<div class="home">
    <section class="banner"><div>
      <h1>${greeting(new Date().getHours())}, admin</h1>
      <p>This is a demo portal. Names, tasks and events are fictional.</p>
      <span class="banner-actions"><a class="button accent" href="#yard">Open the 3D yard</a></span>
    </div></section>
    <section class="panel"><h2>My tasks</h2><ul class="list">${loadTasks().map(taskTemplate).join('')}</ul></section>
    <section class="panel"><h2>Upcoming events</h2>${upcomingTemplate()}</section>
  </div>`,
  mount() {
    for (const input of $$<HTMLInputElement>('[data-task]')) {
      input.addEventListener('change', () => {
        const changed = Number(input.dataset.task);
        write(
          'tasks',
          loadTasks().map((task, index) =>
            index === changed ? { ...task, done: input.checked } : task,
          ),
        );
      });
    }
  },
};
