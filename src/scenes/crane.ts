import { BoxGeometry, Group, Mesh, MeshStandardMaterial, type Object3D } from 'three';

export const TRAVEL_HEIGHT = 6.6;

const MOVE_SPEED = 5;
const HOIST_SPEED = 5.5;
const TROLLEY_BASE = 8.3;
const GRAB_GAP = 0.08;

export interface CraneStep {
  x: number;
  z: number;
  y: number;
  onArrive?(): void;
}

function addBox(
  parent: Object3D,
  size: [number, number, number],
  position: [number, number, number],
  color: string,
): Mesh {
  const box = new Mesh(
    new BoxGeometry(...size),
    new MeshStandardMaterial({ color, roughness: 0.75 }),
  );
  box.position.set(...position);
  box.castShadow = true;
  box.receiveShadow = true;
  parent.add(box);
  return box;
}

const approach = (current: number, target: number, step: number) =>
  current + Math.sign(target - current) * Math.min(Math.abs(target - current), step);

export function createCrane(containerHeight: number) {
  const crane = new Group();
  const trolley = new Group();
  const orange = '#d9481c';
  for (const z of [-6.4, 6.4]) {
    for (const x of [-1.6, 1.6]) addBox(crane, [0.34, 8, 0.34], [x, 4, z], orange);
    addBox(crane, [3.9, 0.4, 0.4], [0, 0.6, z], orange);
    addBox(crane, [3.5, 0.3, 0.3], [0, 7.8, z], orange);
  }
  for (const x of [-1, 1]) addBox(crane, [0.34, 0.5, 14], [x, 8.1, 0], orange);
  crane.add(trolley);
  addBox(trolley, [2.6, 0.4, 1.5], [0, 8.5, 0], '#23314f');
  const spreader = addBox(trolley, [2.4, 0.16, 1.05], [0, TRAVEL_HEIGHT, 0], '#ffc23d');
  const cables = [-0.9, 0.9].map((x) => addBox(trolley, [0.06, 1, 0.06], [x, 0, 0], '#20293a'));

  const steps: CraneStep[] = [];
  let load: Object3D | null = null;

  return {
    object: crane,
    isBusy: () => steps.length > 0,
    run: (...next: CraneStep[]) => steps.push(...next),
    grab: (object: Object3D) => (load = object),
    release: () => (load = null),
    update(delta: number): void {
      const step = steps[0];
      if (step) {
        crane.position.x = approach(crane.position.x, step.x, MOVE_SPEED * delta);
        trolley.position.z = approach(trolley.position.z, step.z, MOVE_SPEED * delta);
        const aligned = crane.position.x === step.x && trolley.position.z === step.z;
        const height = step.y + GRAB_GAP;
        if (aligned)
          spreader.position.y = approach(spreader.position.y, height, HOIST_SPEED * delta);
        if (aligned && spreader.position.y === height) {
          steps.shift();
          step.onArrive?.();
        }
      }
      load?.position.set(
        crane.position.x,
        spreader.position.y - GRAB_GAP - containerHeight / 2,
        trolley.position.z,
      );
      for (const cable of cables) {
        cable.scale.y = TROLLEY_BASE - spreader.position.y;
        cable.position.y = (TROLLEY_BASE + spreader.position.y) / 2;
      }
    },
  };
}
