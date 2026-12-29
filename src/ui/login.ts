import { DEMO_PASSWORD, DEMO_USER, isDemoLogin } from '../domain/session';
import { $, reducedMotion } from './dom';

type Interval = readonly [start: number, end: number];

const FLOOR = 0.722;
const VIDEO_RATIO = 9 / 16;
const DOOR_CHECK = 90;
const ENTER_DELAY = 650;
const DOORS: readonly { selector: string; openings: readonly Interval[] }[] = [
  {
    selector: '.gate-door.left',
    openings: [
      [1.5, 4.15],
      [13.5, 17.1],
    ],
  },
  {
    selector: '.gate-door.right',
    openings: [
      [5.8, 8.25],
      [10.1, 12.75],
    ],
  },
];

export function createLogin(onEnter: () => void) {
  const screen = $('#login');
  const gate = $('.gate');
  const video = $<HTMLVideoElement>('#login-video');
  const videoButton = $('#toggle-video');
  const user = $<HTMLInputElement>('#user');
  const password = $<HTMLInputElement>('#password');
  const error = $('#login-error');

  function alignScene(): void {
    if (screen.hidden) return;
    const base = gate.offsetTop + gate.offsetHeight;
    const height = Math.max(
      screen.clientWidth * VIDEO_RATIO,
      base / FLOOR,
      (screen.clientHeight - base) / (1 - FLOOR),
    );
    video.style.height = `${height}px`;
    video.style.top = `${base - FLOOR * height}px`;
  }

  function updateDoors(): void {
    if (screen.hidden) return;
    for (const { selector, openings } of DOORS) {
      const open = openings.some(
        ([start, end]) => video.currentTime >= start && video.currentTime < end,
      );
      $(selector).classList.toggle('is-open', !video.paused && open);
    }
  }

  function updateVideoButton(): void {
    videoButton.textContent = video.paused ? 'Play scene' : 'Pause scene';
  }

  function play(): void {
    if (reducedMotion) return updateVideoButton();
    video.play().catch(updateVideoButton);
  }

  const observer = new ResizeObserver(alignScene);
  observer.observe(screen);
  observer.observe(gate);
  setInterval(updateDoors, DOOR_CHECK);
  video.addEventListener('play', updateVideoButton);
  video.addEventListener('pause', updateVideoButton);
  videoButton.addEventListener('click', () => (video.paused ? video.play() : video.pause()));

  $('#fill').addEventListener('click', () => {
    user.value = DEMO_USER;
    password.value = DEMO_PASSWORD;
    error.textContent = '';
    $('#enter').focus();
  });

  $('#login-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!isDemoLogin(user.value, password.value)) {
      error.textContent = 'Wrong user or password. Use admin and admin.';
      user.focus();
      return;
    }
    error.textContent = '';
    gate.classList.add('is-entering');
    setTimeout(onEnter, reducedMotion ? 0 : ENTER_DELAY);
  });

  return {
    show(): void {
      screen.hidden = false;
      gate.classList.remove('is-entering');
      password.value = '';
      alignScene();
      play();
    },
    hide(): void {
      video.pause();
      screen.hidden = true;
    },
  };
}
