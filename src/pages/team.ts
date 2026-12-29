import { TEAM } from '../data';
import { $ } from '../ui/dom';
import type { Page } from './page';

function renderPeople(term: string): void {
  const people = TEAM.filter(({ name, area }) => `${name} ${area}`.toLowerCase().includes(term));
  const cards = people.map(({ name, area, color, available }) => {
    const initials = name
      .split(' ')
      .map((part) => part[0])
      .join('');
    return `<li class="panel"><span class="avatar" style="background:${color}">${initials}</span><div><h2>${name}</h2><p>${area}</p><p class="${available ? 'is-available' : ''}">${available ? 'Available' : 'In a meeting'}</p></div></li>`;
  });
  $('.team').innerHTML =
    cards.join('') || '<li class="panel no-results">Nobody found. Try another name or area.</li>';
}

export const team: Page = {
  render: () => `<div class="page-header">
    <div><h1>Team</h1><p>Fictional people.</p></div>
    <input class="search" type="search" placeholder="Search name or area" aria-label="Search name or area">
  </div><ul class="team"></ul>`,
  mount() {
    const search = $<HTMLInputElement>('.search');
    renderPeople('');
    search.addEventListener('input', () => renderPeople(search.value.trim().toLowerCase()));
  },
};
