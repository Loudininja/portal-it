import {
  CircleGeometry,
  Color,
  CubicBezierCurve3,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { CITIES, LANDMASSES, ROUTES } from '../data';
import {
  formatCoordinates,
  isInside,
  nearestTurn,
  toCartesian,
  toRadians,
  type LatLon,
} from '../domain/geo';
import { $, $$, reducedMotion } from '../ui/dom';
import type { SceneFactory } from './stage';

const RADIUS = 2;
const DOT_SPACING = 1.9;
const DOTS_AT_EQUATOR = 190;
const MAX_TILT = 1.3;

const toVector = (position: LatLon, radius = RADIUS) =>
  new Vector3(...toCartesian(position, radius));

function createLand(): InstancedMesh {
  const dots: Vector3[] = [];
  for (let latitude = -56; latitude < 84; latitude += DOT_SPACING) {
    const count = Math.round(DOTS_AT_EQUATOR * Math.cos(toRadians(latitude)));
    for (let index = 0; index < count; index++) {
      const position: LatLon = [latitude, (index / count) * 360 - 180];
      if (LANDMASSES.some((polygon) => isInside(polygon, position))) dots.push(toVector(position));
    }
  }
  const land = new InstancedMesh(
    new CircleGeometry(0.017, 8),
    new MeshBasicMaterial({ color: '#6fa8c9' }),
    dots.length,
  );
  const helper = new Object3D();
  dots.forEach((dot, index) => {
    helper.position.copy(dot);
    helper.lookAt(dot.clone().multiplyScalar(2));
    helper.updateMatrix();
    land.setMatrixAt(index, helper.matrix);
  });
  return land;
}

function createRoute([from, to]: readonly [number, number]) {
  const start = toVector(CITIES[from].position);
  const end = toVector(CITIES[to].position);
  const height = RADIUS + start.distanceTo(end) * 0.32;
  const control = (step: number) =>
    start.clone().lerp(end, step).normalize().multiplyScalar(height);
  const curve = new CubicBezierCurve3(start, control(0.25), control(0.75), end);
  const line = new Mesh(
    new TubeGeometry(curve, 48, 0.006, 5),
    new MeshBasicMaterial({ color: '#ffb98d', transparent: true, opacity: 0.6 }),
  );
  const traveller = new Mesh(
    new SphereGeometry(0.026, 10, 8),
    new MeshBasicMaterial({ color: '#ffffff' }),
  );
  return { curve, line, traveller };
}

export const createGlobe: SceneFactory = ({ scene, camera, orbit, setCaption }) => {
  scene.background = new Color('#0a1530');
  const globe = new Group();
  scene.add(globe);
  globe.add(
    new Mesh(new SphereGeometry(1.985, 64, 48), new MeshBasicMaterial({ color: '#10214a' })),
  );
  globe.add(createLand());

  const markers = CITIES.map(({ position }) => {
    const marker = new Mesh(
      new SphereGeometry(0.034, 16, 12),
      new MeshBasicMaterial({ color: '#ff7a2f' }),
    );
    marker.position.copy(toVector(position, 2.01));
    globe.add(marker);
    return marker;
  });
  const routes = ROUTES.map(createRoute);
  routes.forEach(({ line, traveller }) => globe.add(line, traveller));

  let selected = 0;
  function flyTo(index: number): void {
    selected = index;
    const { name, position } = CITIES[index];
    orbit.targetX = toRadians(position[0]);
    orbit.targetY = nearestTurn(-toRadians(position[1]), orbit.targetY);
    setCaption(name, formatCoordinates(position));
    $$('#scene-controls button').forEach((button, order) =>
      button.setAttribute('aria-pressed', String(order === index)),
    );
  }

  $('#scene-controls').innerHTML = CITIES.map(
    ({ name }) => `<button class="button ghost">${name}</button>`,
  ).join('');
  $$('#scene-controls button').forEach((button, index) =>
    button.addEventListener('click', () => flyTo(index)),
  );
  flyTo(0);
  Object.assign(orbit, { x: orbit.targetX, y: orbit.targetY });

  return {
    resize(aspect) {
      camera.position.z = aspect < 1 ? 8 / Math.max(aspect, 0.6) : 7.4;
    },
    update(time) {
      orbit.targetX = Math.max(-MAX_TILT, Math.min(MAX_TILT, orbit.targetX));
      globe.rotation.set(orbit.x, orbit.y, 0);
      markers.forEach((marker, index) => {
        const pulse = reducedMotion ? 0 : Math.sin(time * 4) * 0.35;
        marker.scale.setScalar(index === selected ? 1.7 + pulse : 1);
      });
      routes.forEach(({ curve, traveller }, index) =>
        curve.getPoint(reducedMotion ? 0.5 : (time * 0.16 + index * 0.13) % 1, traveller.position),
      );
    },
  };
};
