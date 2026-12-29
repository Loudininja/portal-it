const PREFIX = 'portal-it:';

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (error) {
    console.warn('The choice could not be saved in this browser.', error);
  }
}

export function clear(...keys: string[]): void {
  keys.forEach((key) => localStorage.removeItem(PREFIX + key));
}
