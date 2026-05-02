/**
 * Secure API Handler - Calls backend proxy instead of exposing API keys
 * 
 * SECURITY NOTE: Never pass API keys directly from frontend!
 * All API calls should go through a backend proxy that handles authentication.
 * This prevents credential exposure and enables proper rate limiting.
 */

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT || '/api';

/**
 * Generate content using secure backend endpoint
 * @param {string} prompt - The input prompt
 * @param {string} stepLabel - The step label for context
 * @returns {Promise<string>} The generated content
 */
export async function generateContent(prompt, stepLabel) {
  try {
    const response = await fetch(`${API_ENDPOINT}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        stepLabel,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      const errorMessage = errorData?.error || `API Error: ${response.status}`;
      throw new Error(errorMessage);
    }

    const result = await response.json();
    return result.content;
  } catch (error) {
    console.error('Content generation failed:', error);
    throw new Error(`Could not generate content. ${error.message}`);
  }
}

/**
 * Generate chat response using secure backend endpoint
 * @param {string} userMessage - User's message
 * @param {Object} projectContext - Context about the project
 * @returns {Promise<string>} The chat response
 */
export async function generateChatResponse(userMessage, projectContext = {}) {
  try {
    const response = await fetch(`${API_ENDPOINT}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userMessage,
        context: projectContext,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      const errorMessage = errorData?.error || `API Error: ${response.status}`;
      throw new Error(errorMessage);
    }

    const result = await response.json();
    return result.response;
  } catch (error) {
    console.error('Chat request failed:', error);
    throw new Error(`Could not generate response. ${error.message}`);
  }
}

/**
 * Check if API is configured and available
 * @returns {Promise<boolean>} Whether API is available
 */
export async function checkApiAvailability() {
  try {
    const response = await fetch(`${API_ENDPOINT}/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.warn('API health check failed:', error);
    return false;
  }
}
