import { $ } from '../ui/dom';
import type { SceneFactory } from '../scenes/stage';
import type { Page } from './page';

interface ScenePage {
  title: string;
  description: string;
  label: string;
  controls: string;
  load(): Promise<SceneFactory>;
}

function createScenePage({ title, description, label, controls, load }: ScenePage): Page {
  return {
    render: () => `<div class="page-header"><div><h1>${title}</h1><p>${description}</p></div></div>
      <div class="stage"><canvas aria-label="${label}"></canvas><div class="stage-caption"><div><b id="caption-title"></b><p id="caption-text"></p></div></div></div>
      <div class="button-row" id="scene-controls">${controls}</div>`,
    mount() {
      const stage = $('.stage');
      let cancelled = false;
      let stop: (() => void) | undefined;
      Promise.all([import('../scenes/stage'), load()])
        .then(([{ startScene }, factory]) => {
          if (!cancelled) stop = startScene(stage, factory);
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          console.error(error);
          stage.insertAdjacentHTML(
            'beforeend',
            '<p class="stage-error">This device could not open the 3D scene. The other pages work normally.</p>',
          );
        });
      return () => {
        cancelled = true;
        stop?.();
      };
    },
  };
}

export const globe = createScenePage({
  title: '3D globe',
  description: 'Drag to rotate and choose a city to fly to it. The connections are illustrative.',
  label: 'Interactive globe',
  controls: '',
  load: async () => (await import('../scenes/globe')).createGlobe,
});

export const yard = createScenePage({
  title: '3D yard',
  description:
    'Click a container to see its data and use the buttons to move the cargo. Everything is simulated.',
  label: 'Interactive container yard',
  controls: `<button class="button accent" id="receive">Receive container</button>
    <button class="button ghost" id="dispatch">Dispatch selected</button>
    <button class="button ghost" id="night" aria-pressed="false">Night</button>`,
  load: async () => (await import('../scenes/yard')).createYard,
});
