import { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { $ } from '../ui/dom';

export interface Orbit {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export interface SceneContext {
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  canvas: HTMLCanvasElement;
  orbit: Orbit;
  setCaption(title: string, text: string): void;
}

export interface SceneInstance {
  update(time: number, delta: number): void;
  resize(aspect: number): void;
  click?(event: PointerEvent): void;
}

export type SceneFactory = (context: SceneContext) => SceneInstance;

const CLICK_TOLERANCE = 6;
const MAX_DELTA = 0.05;

function trackPointer(
  canvas: HTMLCanvasElement,
  orbit: Orbit,
  onClick: (event: PointerEvent) => void,
): void {
  let last: { x: number; y: number } | null = null;
  let travelled = 0;
  canvas.addEventListener('pointerdown', (event) => {
    last = { x: event.clientX, y: event.clientY };
    travelled = 0;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!last) return;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    travelled += Math.abs(dx) + Math.abs(dy);
    orbit.targetY += dx * 0.006;
    orbit.targetX += dy * 0.005;
    last = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener('pointerup', (event) => {
    last = null;
    if (travelled < CLICK_TOLERANCE) onClick(event);
  });
  canvas.addEventListener('pointercancel', () => (last = null));
}

export function startScene(stage: HTMLElement, factory: SceneFactory): () => void {
  const canvas = $<HTMLCanvasElement>('canvas', stage);
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 200);
  const orbit: Orbit = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const instance = factory({
    scene,
    camera,
    renderer,
    canvas,
    orbit,
    setCaption(title, text) {
      $('#caption-title', stage).textContent = title;
      $('#caption-text', stage).textContent = text;
    },
  });
  trackPointer(canvas, orbit, (event) => instance.click?.(event));

  const resize = () => {
    const { clientWidth, clientHeight } = stage;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    instance.resize(camera.aspect);
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();

  let previous = performance.now();
  renderer.setAnimationLoop((now) => {
    const delta = Math.min(MAX_DELTA, (now - previous) / 1000);
    previous = now;
    const ease = 1 - Math.exp(-delta * 8);
    orbit.x += (orbit.targetX - orbit.x) * ease;
    orbit.y += (orbit.targetY - orbit.y) * ease;
    instance.update(now / 1000, delta);
    renderer.render(scene, camera);
  });

  return () => {
    observer.disconnect();
    renderer.setAnimationLoop(null);
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
