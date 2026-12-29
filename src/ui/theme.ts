import { read, write } from '../storage';

export type Theme = 'light' | 'dark';

export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  write('theme', theme);
}

export const restoreTheme = () => applyTheme(read<Theme>('theme', 'light'));
