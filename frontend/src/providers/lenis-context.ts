import { createContext } from 'react';

export interface LenisContextValue {
  scrollToTop: (immediate?: boolean) => void;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; immediate?: boolean }
  ) => void;
  stop: () => void;
  start: () => void;
}

const noop = (): void => {};

export const LenisContext = createContext<LenisContextValue>({
  scrollToTop: noop,
  scrollTo: noop,
  stop: noop,
  start: noop,
});
