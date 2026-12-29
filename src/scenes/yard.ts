import {
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PlaneGeometry,
  Raycaster,
  SRGBColorSpace,
  Vector2,
} from 'three';
import {
  checkDispatch,
  dispatch,
  freeSlots,
  locate,
  store,
  type Container,
  type Yard,
} from '../domain/yard';
import { $, reducedMotion } from '../ui/dom';
import { TRAVEL_HEIGHT, createCrane, type CraneStep } from './crane';
import type { SceneFactory } from './stage';

type ContainerMesh = Mesh<BoxGeometry, MeshStandardMaterial>;

const HEIGHT = 1.17;
const DOCK = { x: 0, z: 5.2 };
const INITIAL_STACKS = [2, 1, 3, 0, 2, 1, 1, 3, 2, 2, 0, 1, 3, 1, 2];
const CARGO = [
  { name: 'Electronics', color: '#c2441c' },
  { name: 'Coffee', color: '#157f73' },
  { name: 'Furniture', color: '#2c5fa8' },
  { name: 'Parts', color: '#e0a02b' },
  { name: 'Fabric', color: '#8e2f3f' },
  { name: 'Paper', color: '#e6e3da' },
];
const SLOTS = [-2, -1, 0, 1, 2].flatMap((x) =>
  [-1, 0, 1].map((z) => ({ x: x * 3.1, z: z * 1.75 - 1.6 })),
);
const DAY = { sky: '#b9cfe4', sun: '#ffffff', sunPower: 2.6, ambient: 1.5 };
const NIGHT = { sky: '#0a1530', sun: '#8fb0ff', sunPower: 0.9, ambient: 0.7 };

function createRibbedTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 8;
  const context = canvas.getContext('2d');
  for (let x = 0; context && x < 128; x += 8) {
    const gradient = context.createLinearGradient(x, 0, x + 8, 0);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.5, '#b9b9b9');
    gradient.addColorStop(1, '#ffffff');
    context.fillStyle = gradient;
    context.fillRect(x, 0, 8, 8);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export const createYard: SceneFactory = ({
  scene,
  camera,
  renderer,
  canvas,
  orbit,
  setCaption,
}) => {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const sun = new DirectionalLight();
  sun.position.set(9, 16, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 });
  const ambient = new HemisphereLight('#dcebff', '#5b5148');
  const ground = new Mesh(
    new PlaneGeometry(200, 200),
    new MeshStandardMaterial({ color: '#8b95a3', roughness: 0.75 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  const crane = createCrane(HEIGHT);
  scene.add(sun, ambient, ground, crane.object);

  const geometry = new BoxGeometry(2.7, 1.15, 1.15);
  const texture = createRibbedTexture();
  const meshes = new Map<string, ContainerMesh>();
  const leaving = new Map<ContainerMesh, number>();
  let yard: Yard = SLOTS.map(() => []);
  let nextNumber = 100;
  let selected: Container | null = null;
  let distance = 23;

  function createContainer(): { container: Container; mesh: ContainerMesh } {
    const cargo = CARGO[Math.floor(Math.random() * CARGO.length)];
    const container = {
      id: `DEMO ${++nextNumber}`,
      cargo: cargo.name,
      weight: Math.round((4 + Math.random() * 20) * 10) / 10,
    };
    const mesh = new Mesh(
      geometry,
      new MeshStandardMaterial({ color: cargo.color, map: texture, roughness: 0.6 }),
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = container.id;
    meshes.set(container.id, mesh);
    scene.add(mesh);
    return { container, mesh };
  }

  function select(container: Container | null): void {
    if (selected) meshes.get(selected.id)?.material.emissive.set('#000000');
    selected = container;
    if (container) meshes.get(container.id)?.material.emissive.set('#5a2a08');
  }

  function describe({ id, cargo, weight }: Container): void {
    const note = checkDispatch(yard, id) === 'blocked' ? ', under another container' : '';
    setCaption(id, `${cargo}, ${weight} t${note}`);
  }

  const trip = (point: { x: number; z: number }, y: number, onArrive: () => void): CraneStep[] => [
    { ...point, y: TRAVEL_HEIGHT },
    { ...point, y, onArrive },
    { ...point, y: TRAVEL_HEIGHT },
  ];

  function receive(): void {
    if (crane.isBusy()) return;
    const free = freeSlots(yard);
    if (!free.length) return setCaption('Yard is full', 'Dispatch a container to make room');
    const slot = free[Math.floor(Math.random() * free.length)];
    const { container, mesh } = createContainer();
    mesh.position.set(DOCK.x, HEIGHT / 2, DOCK.z);
    select(container);
    setCaption(container.id, 'Arriving at the yard');
    const top = HEIGHT * (yard[slot].length + 1);
    crane.run(
      ...trip(DOCK, HEIGHT, () => crane.grab(mesh)),
      ...trip(SLOTS[slot], top, () => {
        crane.release();
        yard = store(yard, slot, container);
        setCaption(container.id, `${container.cargo}, stored in slot ${slot + 1}`);
      }),
    );
  }

  function dispatchSelected(): void {
    if (crane.isBusy()) return;
    const container = selected;
    const location = container && locate(yard, container.id);
    const mesh = container && meshes.get(container.id);
    if (!container || !location || !mesh) {
      return setCaption('Choose a container', 'Click one of the containers in the yard');
    }
    if (checkDispatch(yard, container.id) === 'blocked') {
      return setCaption(container.id, 'There is a container on top. Dispatch that one first');
    }
    crane.run(
      ...trip(SLOTS[location.slot], HEIGHT * (location.level + 1), () => {
        crane.grab(mesh);
        yard = dispatch(yard, container.id);
      }),
      ...trip(DOCK, HEIGHT, () => {
        crane.release();
        select(null);
        leaving.set(mesh, 1);
        setCaption(container.id, 'Dispatched');
      }),
    );
  }

  function setNight(night: boolean): void {
    const mood = night ? NIGHT : DAY;
    scene.background = new Color(mood.sky);
    scene.fog = new Fog(mood.sky, 30, 75);
    sun.color.set(mood.sun);
    sun.intensity = mood.sunPower;
    ambient.intensity = mood.ambient;
    $('.stage').classList.toggle('is-day', !night);
    $('#night').setAttribute('aria-pressed', String(night));
  }

  function driveAway(delta: number): void {
    for (const [mesh, speed] of leaving) {
      mesh.position.x += speed * delta;
      leaving.set(mesh, speed + delta * 7);
      if (mesh.position.x < 40) continue;
      scene.remove(mesh);
      mesh.material.dispose();
      meshes.delete(mesh.name);
      leaving.delete(mesh);
    }
  }

  INITIAL_STACKS.forEach((count, slot) => {
    for (let level = 0; level < count; level++) {
      const { container, mesh } = createContainer();
      mesh.position.set(SLOTS[slot].x, HEIGHT * (level + 0.5), SLOTS[slot].z);
      yard = store(yard, slot, container);
    }
  });
  setNight(false);
  setCaption('Choose a container', 'Drag to rotate the view');
  Object.assign(orbit, { y: 0.62, targetY: 0.62 });
  $('#receive').addEventListener('click', receive);
  $('#dispatch').addEventListener('click', dispatchSelected);
  $('#night').addEventListener('click', () =>
    setNight($('#night').getAttribute('aria-pressed') !== 'true'),
  );

  const raycaster = new Raycaster();
  return {
    resize(aspect) {
      distance = aspect < 1 ? 22.8 / Math.max(aspect, 0.62) : 23;
    },
    click(event) {
      if (crane.isBusy()) return;
      const bounds = canvas.getBoundingClientRect();
      const pointer = new Vector2(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - ((event.clientY - bounds.top) / bounds.height) * 2,
      );
      raycaster.setFromCamera(pointer, camera);
      const id = raycaster.intersectObjects([...meshes.values()])[0]?.object.name;
      const container = yard.flat().find((item) => item.id === id);
      if (!container) return;
      select(container);
      describe(container);
    },
    update(_time, delta) {
      orbit.targetX = Math.max(-0.35, Math.min(0.6, orbit.targetX));
      const elevation = 0.52 + orbit.x;
      camera.position.set(
        Math.sin(orbit.y) * Math.cos(elevation) * distance,
        Math.sin(elevation) * distance + 1.5,
        Math.cos(orbit.y) * Math.cos(elevation) * distance,
      );
      camera.lookAt(0, 3, 0);
      crane.update(reducedMotion ? delta * 20 : delta);
      driveAway(delta);
    },
  };
};
