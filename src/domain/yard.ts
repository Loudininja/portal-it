export const MAX_HEIGHT = 3;

export interface Container {
  id: string;
  cargo: string;
  weight: number;
}

export type Yard = readonly (readonly Container[])[];

export interface Location {
  slot: number;
  level: number;
}

export type DispatchCheck = 'ready' | 'blocked' | 'missing';

export function locate(yard: Yard, id: string): Location | null {
  for (const [slot, stack] of yard.entries()) {
    const level = stack.findIndex((container) => container.id === id);
    if (level >= 0) return { slot, level };
  }
  return null;
}

export const freeSlots = (yard: Yard): number[] =>
  yard.flatMap((stack, slot) => (stack.length < MAX_HEIGHT ? [slot] : []));

export function store(yard: Yard, slot: number, container: Container): Yard {
  if (!yard[slot] || yard[slot].length >= MAX_HEIGHT) {
    throw new RangeError(`Slot ${slot} cannot receive a container`);
  }
  return yard.map((stack, index) => (index === slot ? [...stack, container] : stack));
}

export function checkDispatch(yard: Yard, id: string): DispatchCheck {
  const location = locate(yard, id);
  if (!location) return 'missing';
  return location.level === yard[location.slot].length - 1 ? 'ready' : 'blocked';
}

export function dispatch(yard: Yard, id: string): Yard {
  if (checkDispatch(yard, id) !== 'ready') throw new Error(`Container ${id} cannot be moved`);
  return yard.map((stack) => stack.filter((container) => container.id !== id));
}
