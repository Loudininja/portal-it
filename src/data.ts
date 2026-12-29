import { addDays, toKey, type EventsByDay } from './domain/calendar';
import type { LatLon } from './domain/geo';

export interface Task {
  text: string;
  done: boolean;
}

export const TEAM = [
  { name: 'Ana Prado', area: 'Product', color: '#b4481a', available: true },
  { name: 'Bruno Leal', area: 'Infrastructure', color: '#157f73', available: true },
  { name: 'Carla Nunes', area: 'Design', color: '#7a4b94', available: false },
  { name: 'Diego Faria', area: 'Development', color: '#2c5fa8', available: true },
  { name: 'Elisa Moura', area: 'Support', color: '#a8324a', available: true },
  { name: 'Fabio Reis', area: 'Development', color: '#4c6b1f', available: false },
  { name: 'Gisele Antunes', area: 'Finance', color: '#8a5a00', available: true },
  { name: 'Hugo Campos', area: 'Security', color: '#3b4a6b', available: true },
] as const;

export const createTasks = (): Task[] => [
  { text: 'Review the quarterly plan', done: false },
  { text: 'Approve the new portal look', done: true },
  { text: 'Answer the internal survey', done: false },
  { text: 'Check the calendar for the week', done: false },
];

export const createEvents = (today: Date): EventsByDay => ({
  [toKey(addDays(today, -3))]: [{ title: 'Team talk', kind: 'meeting' }],
  [toKey(today)]: [{ title: 'Team meeting', kind: 'meeting' }],
  [toKey(addDays(today, 2))]: [{ title: 'Website delivery', kind: 'delivery' }],
  [toKey(addDays(today, 5))]: [{ title: 'Training', kind: 'meeting' }],
});

export const CITIES: readonly { name: string; position: LatLon }[] = [
  { name: 'Caxias do Sul', position: [-29.17, -51.18] },
  { name: 'São Paulo', position: [-23.55, -46.63] },
  { name: 'New York', position: [40.7, -74] },
  { name: 'Lisbon', position: [38.72, -9.14] },
  { name: 'Rotterdam', position: [51.92, 4.48] },
  { name: 'Cape Town', position: [-33.92, 18.42] },
  { name: 'Dubai', position: [25.2, 55.27] },
  { name: 'Shanghai', position: [31.23, 121.47] },
  { name: 'Sydney', position: [-33.87, 151.2] },
];

export const ROUTES: readonly (readonly [from: number, to: number])[] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [1, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [4, 6],
];

export const LANDMASSES: readonly (readonly LatLon[])[] = [
  [
    [70, -165],
    [70, -100],
    [62, -78],
    [52, -56],
    [45, -65],
    [30, -81],
    [25, -80],
    [30, -90],
    [22, -98],
    [16, -94],
    [9, -80],
    [15, -105],
    [23, -110],
    [34, -120],
    [48, -125],
    [60, -145],
  ],
  [
    [11, -73],
    [8, -60],
    [0, -50],
    [-7, -35],
    [-22, -41],
    [-34, -54],
    [-40, -62],
    [-54, -68],
    [-45, -74],
    [-18, -71],
    [-5, -81],
  ],
  [
    [36, -6],
    [43, -9],
    [48, -4],
    [58, 6],
    [70, 20],
    [68, 45],
    [72, 75],
    [76, 105],
    [70, 140],
    [66, 178],
    [60, 162],
    [52, 142],
    [42, 131],
    [38, 122],
    [30, 122],
    [22, 112],
    [10, 108],
    [2, 103],
    [14, 98],
    [22, 90],
    [15, 80],
    [8, 77],
    [20, 72],
    [25, 62],
    [24, 57],
    [13, 45],
    [28, 34],
    [36, 36],
    [40, 26],
    [38, 15],
    [44, 9],
  ],
  [
    [35, -6],
    [37, 10],
    [31, 32],
    [12, 43],
    [11, 51],
    [-5, 39],
    [-20, 35],
    [-34, 26],
    [-34, 18],
    [-15, 12],
    [4, 9],
    [5, -8],
    [14, -17],
    [28, -12],
  ],
  [
    [-12, 131],
    [-11, 142],
    [-25, 153],
    [-38, 147],
    [-32, 133],
    [-34, 116],
    [-22, 114],
  ],
  [
    [83, -35],
    [76, -20],
    [60, -43],
    [70, -54],
    [78, -70],
  ],
];
