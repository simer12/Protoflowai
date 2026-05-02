// Session Storage utilities for SDLC workflow persistence
// Single source of truth: React state is persisted to sessionStorage
// Always use these methods - never manipulate window.sessionStorage directly

const SESSION_KEYS = {
  GENERATED_CONTENT: 'sdlc_generated_content',
  APPROVED_STATES: 'sdlc_approved_states',
  FEEDBACK_STATES: 'sdlc_feedback_states',
  PROJECT_PROMPT: 'sdlc_project_prompt',
  API_KEY: 'sdlc_api_key',
  CURRENT_STEP: 'sdlc_current_step'
};

// Helper function to safely set item with error handling
const setSafeItem = (key, value) => {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Failed to save ${key} to session storage:`, error);
  }
};

// Helper function to safely get item with error handling
const getSafeItem = (key, defaultValue = null) => {
  try {
    const item = window.sessionStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Failed to load ${key} from session storage:`, error);
    return defaultValue;
  }
};

export const sessionStorage = {
  // Save generated content for a specific step
  saveGeneratedContent: (stepId, content) => {
    const existingContent = getSafeItem(SESSION_KEYS.GENERATED_CONTENT, {});
    const updatedContent = { ...existingContent, [stepId]: content };
    setSafeItem(SESSION_KEYS.GENERATED_CONTENT, updatedContent);
  },

  // Save entire generated content object at once (preferred method for multiple updates)
  saveGeneratedContentBatch: (contentObject) => {
    setSafeItem(SESSION_KEYS.GENERATED_CONTENT, contentObject);
  },

  // Get all generated content
  getGeneratedContent: () => {
    return getSafeItem(SESSION_KEYS.GENERATED_CONTENT, {});
  },

  // Save approved states
  saveApprovedStates: (approvedStates) => {
    setSafeItem(SESSION_KEYS.APPROVED_STATES, approvedStates);
  },

  // Get approved states
  getApprovedStates: () => {
    return getSafeItem(SESSION_KEYS.APPROVED_STATES, {});
  },

  // Save feedback states
  saveFeedbackStates: (feedbackStates) => {
    setSafeItem(SESSION_KEYS.FEEDBACK_STATES, feedbackStates);
  },

  // Get feedback states
  getFeedbackStates: () => {
    return getSafeItem(SESSION_KEYS.FEEDBACK_STATES, {});
  },

  // Save project prompt
  saveProjectPrompt: (prompt) => {
    setSafeItem(SESSION_KEYS.PROJECT_PROMPT, prompt);
  },

  // Get project prompt
  getProjectPrompt: () => {
    try {
      return window.sessionStorage.getItem(SESSION_KEYS.PROJECT_PROMPT) || '';
    } catch (error) {
      console.warn('Failed to load project prompt from session storage:', error);
      return '';
    }
  },

  // Save API key (Note: Consider security implications in production)
  saveApiKey: (apiKey) => {
    setSafeItem(SESSION_KEYS.API_KEY, apiKey);
  },

  // Get API key
  getApiKey: () => {
    try {
      return window.sessionStorage.getItem(SESSION_KEYS.API_KEY) || '';
    } catch (error) {
      console.warn('Failed to load API key from session storage:', error);
      return '';
    }
  },

  // Save current step
  saveCurrentStep: (step) => {
    setSafeItem(SESSION_KEYS.CURRENT_STEP, step);
  },

  // Get current step
  getCurrentStep: () => {
    try {
      return window.sessionStorage.getItem(SESSION_KEYS.CURRENT_STEP) || 'api_input';
    } catch (error) {
      console.warn('Failed to load current step from session storage:', error);
      return 'api_input';
    }
  },

  // Clear all SDLC data from session storage
  clearAll: () => {
    try {
      Object.values(SESSION_KEYS).forEach(key => {
        window.sessionStorage.removeItem(key);
      });
    } catch (error) {
      console.warn('Failed to clear session storage:', error);
    }
  },

  // Check if content exists for a specific step
  hasContentForStep: (stepId) => {
    const content = sessionStorage.getGeneratedContent();
    return content[stepId] && content[stepId].trim().length > 0;
  }
};