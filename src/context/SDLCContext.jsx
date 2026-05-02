/**
 * SDLC Workflow Context
 * 
 * Centralized state management for the Software Development Life Cycle workflow.
 * Reduces prop drilling and provides a single source of truth for workflow state.
 * 
 * Usage:
 * const sdlcContext = useContext(SDLCContext);
 * const { projectPrompt, currentStep, setProjectPrompt, navigateToStep } = sdlcContext;
 */

import React, { createContext, useReducer, useCallback } from 'react';
import PropTypes from 'prop-types';

export const SDLCContext = createContext();

/**
 * Initial state for the SDLC workflow
 */
const initialState = {
  // User Input
  apiKey: '',
  projectPrompt: '',

  // Workflow Progress
  currentStep: 'api_input',
  approved: {},
  feedback: {},

  // Generated Content
  generatedContent: {},

  // UI State
  isLoading: false,
  isPresentationMode: false,
  presentationStep: 1,
  isDemoMode: false,
  showDiagramShowcase: false,

  // Chat State
  isChatbotOpen: false,
  isChatLoading: false,

  // Error State
  lastError: null,
};

/**
 * Action types for the reducer
 */
const ACTION_TYPES = {
  // User Input
  SET_API_KEY: 'SET_API_KEY',
  SET_PROJECT_PROMPT: 'SET_PROJECT_PROMPT',

  // Workflow Progress
  SET_CURRENT_STEP: 'SET_CURRENT_STEP',
  SET_APPROVED: 'SET_APPROVED',
  SET_FEEDBACK: 'SET_FEEDBACK',

  // Generated Content
  SET_GENERATED_CONTENT: 'SET_GENERATED_CONTENT',
  UPDATE_GENERATED_CONTENT: 'UPDATE_GENERATED_CONTENT',

  // UI State
  SET_IS_LOADING: 'SET_IS_LOADING',
  SET_PRESENTATION_MODE: 'SET_PRESENTATION_MODE',
  SET_PRESENTATION_STEP: 'SET_PRESENTATION_STEP',
  TOGGLE_DEMO_MODE: 'TOGGLE_DEMO_MODE',
  SET_SHOW_DIAGRAM_SHOWCASE: 'SET_SHOW_DIAGRAM_SHOWCASE',

  // Chat State
  SET_CHATBOT_OPEN: 'SET_CHATBOT_OPEN',
  SET_CHAT_LOADING: 'SET_CHAT_LOADING',

  // Error State
  SET_LAST_ERROR: 'SET_LAST_ERROR',

  // Bulk Reset
  RESET_STATE: 'RESET_STATE',
  RESET_WORKFLOW: 'RESET_WORKFLOW',
};

/**
 * Reducer function for managing SDLC state
 */
function sdlcReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.SET_API_KEY:
      return { ...state, apiKey: action.payload };

    case ACTION_TYPES.SET_PROJECT_PROMPT:
      return { ...state, projectPrompt: action.payload };

    case ACTION_TYPES.SET_CURRENT_STEP:
      return { ...state, currentStep: action.payload };

    case ACTION_TYPES.SET_APPROVED:
      return { ...state, approved: { ...state.approved, ...action.payload } };

    case ACTION_TYPES.SET_FEEDBACK:
      return { ...state, feedback: { ...state.feedback, ...action.payload } };

    case ACTION_TYPES.SET_GENERATED_CONTENT:
      return { ...state, generatedContent: action.payload };

    case ACTION_TYPES.UPDATE_GENERATED_CONTENT:
      return {
        ...state,
        generatedContent: { ...state.generatedContent, ...action.payload },
      };

    case ACTION_TYPES.SET_IS_LOADING:
      return { ...state, isLoading: action.payload };

    case ACTION_TYPES.SET_PRESENTATION_MODE:
      return { ...state, isPresentationMode: action.payload };

    case ACTION_TYPES.SET_PRESENTATION_STEP:
      return { ...state, presentationStep: action.payload };

    case ACTION_TYPES.TOGGLE_DEMO_MODE:
      return { ...state, isDemoMode: !state.isDemoMode };

    case ACTION_TYPES.SET_SHOW_DIAGRAM_SHOWCASE:
      return { ...state, showDiagramShowcase: action.payload };

    case ACTION_TYPES.SET_CHATBOT_OPEN:
      return { ...state, isChatbotOpen: action.payload };

    case ACTION_TYPES.SET_CHAT_LOADING:
      return { ...state, isChatLoading: action.payload };

    case ACTION_TYPES.SET_LAST_ERROR:
      return { ...state, lastError: action.payload };

    case ACTION_TYPES.RESET_STATE:
      return initialState;

    case ACTION_TYPES.RESET_WORKFLOW:
      return {
        ...state,
        currentStep: 'api_input',
        approved: {},
        feedback: {},
        generatedContent: {},
        apiKey: '',
        projectPrompt: '',
      };

    default:
      return state;
  }
}

/**
 * SDLC Context Provider Component
 * Wraps the application with centralized state management
 */
export function SDLCProvider({ children }) {
  const [state, dispatch] = useReducer(sdlcReducer, initialState);

  // Action creators for convenience
  const setApiKey = useCallback(
    (apiKey) => dispatch({ type: ACTION_TYPES.SET_API_KEY, payload: apiKey }),
    []
  );

  const setProjectPrompt = useCallback(
    (prompt) => dispatch({ type: ACTION_TYPES.SET_PROJECT_PROMPT, payload: prompt }),
    []
  );

  const setCurrentStep = useCallback(
    (step) => dispatch({ type: ACTION_TYPES.SET_CURRENT_STEP, payload: step }),
    []
  );

  const setApproved = useCallback(
    (stepId, approved) =>
      dispatch({ type: ACTION_TYPES.SET_APPROVED, payload: { [stepId]: approved } }),
    []
  );

  const setFeedback = useCallback(
    (stepId, feedback) =>
      dispatch({ type: ACTION_TYPES.SET_FEEDBACK, payload: { [stepId]: feedback } }),
    []
  );

  const updateGeneratedContent = useCallback(
    (updates) => dispatch({ type: ACTION_TYPES.UPDATE_GENERATED_CONTENT, payload: updates }),
    []
  );

  const setIsLoading = useCallback(
    (isLoading) => dispatch({ type: ACTION_TYPES.SET_IS_LOADING, payload: isLoading }),
    []
  );

  const setPresentationMode = useCallback(
    (mode) => dispatch({ type: ACTION_TYPES.SET_PRESENTATION_MODE, payload: mode }),
    []
  );

  const toggleDemoMode = useCallback(
    () => dispatch({ type: ACTION_TYPES.TOGGLE_DEMO_MODE }),
    []
  );

  const resetWorkflow = useCallback(
    () => dispatch({ type: ACTION_TYPES.RESET_WORKFLOW }),
    []
  );

  const setLastError = useCallback(
    (error) => dispatch({ type: ACTION_TYPES.SET_LAST_ERROR, payload: error }),
    []
  );

  const value = {
    // State
    ...state,

    // Actions
    setApiKey,
    setProjectPrompt,
    setCurrentStep,
    setApproved,
    setFeedback,
    updateGeneratedContent,
    setIsLoading,
    setPresentationMode,
    toggleDemoMode,
    resetWorkflow,
    setLastError,
  };

  return <SDLCContext.Provider value={value}>{children}</SDLCContext.Provider>;
}

SDLCProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export { ACTION_TYPES };
