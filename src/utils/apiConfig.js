/**
 * API Configuration Module
 * Centralized configuration for AI API settings
 * 
 * Supports multiple providers and models.
 * Use environment variables to override defaults.
 */

/**
 * @typedef {Object} APIConfig
 * @property {string} provider - AI provider name ('groq', 'openai', 'anthropic', etc.)
 * @property {string} baseUrl - API endpoint URL
 * @property {string} model - Model identifier
 * @property {number} maxTokens - Maximum tokens for generation
 * @property {number} temperature - Sampling temperature (0-2)
 * @property {number} timeout - Request timeout in milliseconds
 */

/**
 * Default API configuration
 * Override with environment variables: VITE_API_PROVIDER, VITE_API_MODEL, etc.
 * @type {APIConfig}
 */
export const DEFAULT_API_CONFIG = {
  provider: import.meta.env.VITE_API_PROVIDER || 'groq',
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'https://api.groq.com/openai/v1',
  model: import.meta.env.VITE_API_MODEL || 'llama-3.3-70b-versatile',
  maxTokens: parseInt(import.meta.env.VITE_API_MAX_TOKENS || '4096'),
  temperature: parseFloat(import.meta.env.VITE_API_TEMPERATURE || '0.7'),
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000'),
};

/**
 * Step-specific API configurations
 * Override defaults for specific workflow steps that need different token limits
 */
export const STEP_API_CONFIG = {
  code_generation: {
    maxTokens: 12000, // High token limit for comprehensive Tailwind styling
    temperature: 0.5, // Balanced: precise instruction-following with creative UI choices
  },
  security_review: {
    maxTokens: 4096,
    temperature: 0.3, // More analytical, less creative
  },
  code_review: {
    maxTokens: 4096,
    temperature: 0.3, // Precise, analytical feedback
  },
};

/**
 * Model configurations for different providers
 * Used for validation and generation parameter optimization
 */
export const PROVIDER_MODELS = {
  groq: {
    models: [
      'llama-3.3-70b-versatile',
      'mixtral-8x7b-32768',
      'gemma-7b-it',
      'llama-3.1-405b-reasoning',
    ],
    endpoint: '/chat/completions',
    supportsSystemPrompt: true,
  },
  openai: {
    models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    endpoint: '/chat/completions',
    supportsSystemPrompt: true,
  },
  anthropic: {
    models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'],
    endpoint: '/messages',
    supportsSystemPrompt: true,
  },
};

/**
 * Get provider configuration
 * @param {string} [provider] - Provider name, defaults to configured provider
 * @returns {Object|null} Provider configuration or null if not found
 */
export function getProviderConfig(provider = DEFAULT_API_CONFIG.provider) {
  return PROVIDER_MODELS[provider.toLowerCase()] || null;
}

/**
 * Validate that model is supported by provider
 * @param {string} provider - Provider name
 * @param {string} model - Model identifier
 * @returns {boolean} True if model is supported
 */
export function isModelSupported(provider, model) {
  const config = getProviderConfig(provider);
  if (!config) return false;
  return config.models.includes(model);
}

/**
 * Get the full API endpoint URL
 * @returns {string} Full endpoint URL
 */
export function getApiEndpoint() {
  const config = DEFAULT_API_CONFIG;
  const provider = getProviderConfig(config.provider);
  if (!provider) {
    throw new Error(`Unsupported provider: ${config.provider}`);
  }
  return config.baseUrl + provider.endpoint;
}

/**
 * Validate configuration
 * @throws {Error} If configuration is invalid
 */
export function validateConfig() {
  const config = DEFAULT_API_CONFIG;
  
  if (!config.provider) {
    throw new Error('API_PROVIDER is not configured');
  }
  
  if (!config.model) {
    throw new Error('API_MODEL is not configured');
  }

  if (!isModelSupported(config.provider, config.model)) {
    console.warn(`Model "${config.model}" may not be officially supported by provider "${config.provider}"`);
  }

  if (config.temperature < 0 || config.temperature > 2) {
    throw new Error('API_TEMPERATURE must be between 0 and 2');
  }

  return true;
}

export default DEFAULT_API_CONFIG;
