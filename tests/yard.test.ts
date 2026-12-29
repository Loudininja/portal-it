import { describe, expect, it } from 'vitest';
import { checkDispatch, dispatch, freeSlots, locate, store, type Yard } from '../src/domain/yard';

const box = (id: string) => ({ id, cargo: 'Coffee', weight: 10 });
const yard: Yard = [[box('A'), box('B')], [], [box('C'), box('D'), box('E')]];

describe('yard', () => {
  it('locates a container', () => {
    expect(locate(yard, 'D')).toEqual({ slot: 2, level: 1 });
    expect(locate(yard, 'Z')).toBeNull();
  });

  it('lists only slots with room', () => {
    expect(freeSlots(yard)).toEqual([0, 1]);
  });

  it('stores a container on top of the stack', () => {
    expect(store(yard, 0, box('F'))[0].map((item) => item.id)).toEqual(['A', 'B', 'F']);
  });

  it('refuses full and unknown slots', () => {
    expect(() => store(yard, 2, box('F'))).toThrow(RangeError);
    expect(() => store(yard, 9, box('F'))).toThrow(RangeError);
  });

  it('only dispatches the container on top', () => {
    expect(checkDispatch(yard, 'B')).toBe('ready');
    expect(checkDispatch(yard, 'A')).toBe('blocked');
    expect(checkDispatch(yard, 'Z')).toBe('missing');
    expect(dispatch(yard, 'B')[0].map((item) => item.id)).toEqual(['A']);
    expect(() => dispatch(yard, 'A')).toThrow();
  });
});
