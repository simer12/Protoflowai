/**
 * Custom Hook: useSDLC
 * 
 * Provides easy access to SDLC context state and actions.
 * Always ensure SDLCProvider wraps your component tree.
 */

import { useContext } from 'react';
import { SDLCContext } from '../context/SDLCContext';

/**
 * Hook to use SDLC context
 * @returns {Object} SDLC state and actions
 * @throws {Error} If used outside SDLCProvider
 * 
 * @example
 * const { projectPrompt, setProjectPrompt, currentStep, setCurrentStep } = useSDLC();
 */
export function useSDLC() {
  const context = useContext(SDLCContext);

  if (!context) {
    throw new Error(
      'useSDLC must be used within an SDLCProvider. ' +
      'Make sure your component is wrapped with <SDLCProvider>.'
    );
  }

  return context;
}

export default useSDLC;
