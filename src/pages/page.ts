export interface Page {
  render(): string;
  mount(refresh: () => void): void | (() => void);
}
