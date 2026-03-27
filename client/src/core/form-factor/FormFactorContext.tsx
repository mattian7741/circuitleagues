/**
 * Form factor context provider.
 * Wraps the app to expose form factor state to descendants.
 */

import {
  createContext,
  useContext,
  type ReactNode,
} from 'react';
import { useFormFactor, type FormFactorState } from './useFormFactor';

const FormFactorContext = createContext<FormFactorState | null>(null);

export function FormFactorProvider({ children }: { children: ReactNode }) {
  const state = useFormFactor();
  return (
    <FormFactorContext.Provider value={state}>
      {children}
    </FormFactorContext.Provider>
  );
}

export function useFormFactorContext(): FormFactorState {
  const ctx = useContext(FormFactorContext);
  if (!ctx) {
    throw new Error('useFormFactorContext must be used within FormFactorProvider');
  }
  return ctx;
}
