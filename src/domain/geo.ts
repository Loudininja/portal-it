export type LatLon = readonly [latitude: number, longitude: number];

const TURN = Math.PI * 2;

export const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function toCartesian(
  [latitude, longitude]: LatLon,
  radius: number,
): [number, number, number] {
  const lat = toRadians(latitude);
  const lon = toRadians(longitude);
  return [
    Math.cos(lat) * Math.sin(lon) * radius,
    Math.sin(lat) * radius,
    Math.cos(lat) * Math.cos(lon) * radius,
  ];
}

export function isInside(polygon: readonly LatLon[], [latitude, longitude]: LatLon): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [latA, lonA] = polygon[i];
    const [latB, lonB] = polygon[j];
    const crosses = latA > latitude !== latB > latitude;
    if (crosses && longitude < ((lonB - lonA) * (latitude - latA)) / (latB - latA) + lonA)
      inside = !inside;
  }
  return inside;
}

export const nearestTurn = (target: number, current: number) =>
  target + Math.round((current - target) / TURN) * TURN;

export function formatCoordinates([latitude, longitude]: LatLon): string {
  const part = (value: number, positive: string, negative: string) =>
    `${Math.abs(value).toFixed(1)}° ${value < 0 ? negative : positive}`;
  return `${part(latitude, 'N', 'S')}, ${part(longitude, 'E', 'W')}`;
}
