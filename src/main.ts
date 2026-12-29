import './styles.css';
import { calendar } from './pages/calendar';
import { home } from './pages/home';
import type { Page } from './pages/page';
import { globe, yard } from './pages/scenes';
import { settings } from './pages/settings';
import { team } from './pages/team';
import { startChristmas } from './ui/christmas';
import { $, $$ } from './ui/dom';
import { createLogin } from './ui/login';
import { restoreTheme } from './ui/theme';

const SESSION_KEY = 'portal-it:signed-in';
const PAGES: Record<string, Page> = { home, team, calendar, globe, yard, settings };
const app = $('#app');
let unmount: (() => void) | void;

function showPage(): void {
  if (app.hidden) return;
  const requested = location.hash.slice(1);
  const name = Object.hasOwn(PAGES, requested) ? requested : 'home';
  unmount?.();
  for (const link of $$<HTMLAnchorElement>('.sidebar a')) {
    if (link.hash === `#${name}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  $('#page').innerHTML = PAGES[name].render();
  unmount = PAGES[name].mount(showPage);
}

function enter(): void {
  sessionStorage.setItem(SESSION_KEY, 'true');
  login.hide();
  app.hidden = false;
  showPage();
  $('#page').focus();
}

function signOut(): void {
  sessionStorage.removeItem(SESSION_KEY);
  unmount?.();
  unmount = undefined;
  app.hidden = true;
  history.replaceState(null, '', location.pathname);
  login.show();
  $('#user').focus();
}

const login = createLogin(enter);

restoreTheme();
startChristmas();
document.addEventListener('click', (event) => {
  if ((event.target as Element).closest('[data-sign-out]')) signOut();
});
addEventListener('hashchange', () => {
  showPage();
  scrollTo(0, 0);
});

if (sessionStorage.getItem(SESSION_KEY)) enter();
else login.show();
