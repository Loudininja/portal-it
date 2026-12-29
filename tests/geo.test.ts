import { describe, expect, it } from 'vitest';
import { CITIES, LANDMASSES } from '../src/data';
import { formatCoordinates, isInside, nearestTurn, toCartesian } from '../src/domain/geo';
import { greeting, isChristmasSeason, isDemoLogin } from '../src/domain/session';

describe('geo', () => {
  it('places points on the sphere', () => {
    const [x, y, z] = toCartesian([0, 90], 2);
    expect(x).toBeCloseTo(2);
    expect(y).toBeCloseTo(0);
    expect(z).toBeCloseTo(0);
    expect(Math.hypot(...toCartesian([-29.17, -51.18], 2))).toBeCloseTo(2);
  });

  it('separates land from ocean', () => {
    const onLand = (position: readonly [number, number]) =>
      LANDMASSES.some((polygon) => isInside(polygon, position));
    expect(onLand(CITIES[0].position)).toBe(true);
    expect(onLand([0, -150])).toBe(false);
  });

  it('chooses the shortest rotation', () => {
    expect(nearestTurn(0.1, Math.PI * 2)).toBeCloseTo(Math.PI * 2 + 0.1);
    expect(nearestTurn(0.1, 0)).toBeCloseTo(0.1);
  });

  it('formats coordinates', () => {
    expect(formatCoordinates([-29.17, -51.18])).toBe('29.2° S, 51.2° W');
    expect(formatCoordinates([31.23, 121.47])).toBe('31.2° N, 121.5° E');
  });
});

describe('session', () => {
  it('accepts only the demo login', () => {
    expect(isDemoLogin(' Admin ', 'admin')).toBe(true);
    expect(isDemoLogin('admin', 'Admin')).toBe(false);
  });

  it('turns Christmas on from December until January 6', () => {
    expect(isChristmasSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isChristmasSeason(new Date(2027, 0, 6))).toBe(true);
    expect(isChristmasSeason(new Date(2027, 0, 7))).toBe(false);
  });

  it('greets by the time of day', () => {
    expect([8, 12, 18].map(greeting)).toEqual(['Good morning', 'Good afternoon', 'Good evening']);
  });
});
