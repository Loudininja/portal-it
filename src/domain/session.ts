export const DEMO_USER = 'admin';
export const DEMO_PASSWORD = 'admin';

export const isDemoLogin = (user: string, password: string) =>
  user.trim().toLowerCase() === DEMO_USER && password === DEMO_PASSWORD;

export const isChristmasSeason = (date: Date) =>
  date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() < 7);

export function greeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  return hour < 18 ? 'Good afternoon' : 'Good evening';
}
