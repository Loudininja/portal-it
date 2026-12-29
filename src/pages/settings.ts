import { clear } from '../storage';
import { isChristmasOn, toggleChristmas } from '../ui/christmas';
import { $, $$ } from '../ui/dom';
import { applyTheme, currentTheme, type Theme } from '../ui/theme';
import type { Page } from './page';

const themeButton = (theme: Theme, label: string) =>
  `<button class="button ghost" data-theme-option="${theme}" aria-pressed="${currentTheme() === theme}">${label}</button>`;

export const settings: Page = {
  render:
    () => `<div class="page-header"><div><h1>Settings</h1><p>Your choices are saved in this browser.</p></div></div>
  <section class="panel settings">
    <div class="setting"><div><h3>Theme</h3><p>Changes the portal colors.</p></div><div class="button-row">${themeButton('light', 'Light')}${themeButton('dark', 'Dark')}</div></div>
    <div class="setting"><div><h3>Christmas effects</h3><p>Snow in the portal and lights on the sign-in page.</p></div><button class="button ghost" id="christmas" aria-pressed="${isChristmasOn()}">${isChristmasOn() ? 'On' : 'Off'}</button></div>
    <div class="setting"><div><h3>Demo data</h3><p>Restores the original tasks and calendar.</p></div><button class="button ghost" id="restore">Restore</button></div>
    <div class="setting"><div><h3>Session</h3><p>Returns to the sign-in page.</p></div><button class="button ghost" data-sign-out>Sign out</button></div>
  </section>`,
  mount(refresh) {
    for (const button of $$('[data-theme-option]')) {
      button.addEventListener('click', () => {
        const theme = button.dataset.themeOption as Theme;
        applyTheme(theme);
        refresh();
        $(`[data-theme-option="${theme}"]`).focus();
      });
    }
    $('#christmas').addEventListener('click', () => {
      toggleChristmas();
      refresh();
      $('#christmas').focus();
    });
    $('#restore').addEventListener('click', () => {
      clear('tasks', 'events');
      location.hash = 'home';
    });
  },
};
