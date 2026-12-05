import { useContext } from 'react';
import { LenisContext, type LenisContextValue } from '@/providers/lenis-context';

/**
 * Access global Lenis smooth-scroll controls inside any component.
 */
export function useLenis(): LenisContextValue {
  return useContext(LenisContext);
}
