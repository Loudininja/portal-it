import { isChristmasSeason } from '../domain/session';
import { read, write } from '../storage';
import { $, reducedMotion } from './dom';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  opacity: number;
  phase: number;
}

const BULBS = ['#e2382b', '#ffc23d', '#2aa36b', '#3d8bff'];
const GARLANDS = 9;
const GARLAND_WIDTH = 59.1;
const MAX_FLAKES = 130;

const canvas = $<HTMLCanvasElement>('#snow');
const context = canvas.getContext('2d');
const lights = $<SVGElement>('.lights');
let enabled = read('christmas', isChristmasSeason(new Date()));
let flakes: Flake[] = [];
let frame = 0;
let previousTime = 0;

function drawLights(): void {
  let wire = 'M0 6';
  let bulbs = '';
  for (let index = 0; index < GARLANDS; index++) {
    const x = index * GARLAND_WIDTH;
    wire += `Q${x + GARLAND_WIDTH / 2} 34 ${x + GARLAND_WIDTH} 6`;
    [0.25, 0.5, 0.75].forEach((step, position) => {
      const order = index * 3 + position;
      const y = 11 + 56 * step * (1 - step);
      bulbs += `<circle cx="${x + step * GARLAND_WIDTH}" cy="${y}" r="4.6" fill="${BULBS[order % 4]}" style="animation-delay:${-(order % 4) * 0.6}s"/>`;
    });
  }
  lights.innerHTML = `<path d="${wire}" fill="none" stroke="#1f5a3c" stroke-width="2"/>${bulbs}`;
}

function createFlake(): Flake {
  const depth = Math.random();
  return {
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    radius: 0.8 + depth * 2.4,
    speed: 0.35 + depth * 1.1,
    opacity: 0.35 + depth * 0.55,
    phase: Math.random() * 7,
  };
}

function snow(time: number): void {
  frame = 0;
  if (!context) return;
  const ratio = Math.min(devicePixelRatio, 2);
  const step = Math.min(50, time - previousTime) / 16;
  previousTime = time;
  const width = Math.floor(innerWidth * ratio);
  const height = Math.floor(innerHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });

  const onLightPage = !$('#app').hidden && document.documentElement.dataset.theme !== 'dark';
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, innerWidth, innerHeight);
  context.fillStyle = onLightPage ? '#9db2d3' : '#ffffff';
  for (const flake of flakes) {
    flake.y += flake.speed * step;
    flake.x += Math.sin(time / 1400 + flake.phase) * 0.35 * step;
    if (flake.y > innerHeight + 6) Object.assign(flake, { x: Math.random() * innerWidth, y: -6 });
    context.globalAlpha = flake.opacity;
    context.beginPath();
    context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    context.fill();
  }
  schedule();
}

function schedule(): void {
  if (enabled && !reducedMotion && !document.hidden && !frame) frame = requestAnimationFrame(snow);
}

function apply(): void {
  canvas.hidden = !enabled;
  lights.toggleAttribute('hidden', !enabled);
  $('#toggle-christmas').textContent = enabled ? 'Turn Christmas off' : 'Turn Christmas on';
  cancelAnimationFrame(frame);
  frame = 0;
  flakes = Array.from({ length: Math.min(MAX_FLAKES, Math.floor(innerWidth / 9)) }, createFlake);
  schedule();
}

export const isChristmasOn = () => enabled;

export function toggleChristmas(): void {
  enabled = !enabled;
  write('christmas', enabled);
  apply();
}

export function startChristmas(): void {
  drawLights();
  apply();
  document.addEventListener('visibilitychange', schedule);
  $('#toggle-christmas').addEventListener('click', toggleChristmas);
}
