/**
 * AI Configuration
 * 
 * Switched to Groq API for better availability and faster inference
 * Groq offers excellent uptime and processing speed
 * 
 * Latest model information: https://console.groq.com/docs/models
 * Last updated: April 17, 2026
 */

/**
 * AI Configuration Object
 * All API calls use this configuration
 */
export const aiConfig = {
  // API Configuration (Groq - OpenAI compatible)
  apiBaseUrl: 'https://api.groq.com/openai/v1',
  
  /**
   * Build the full API endpoint URL
   * @returns {string} Full API endpoint
   */
  getApiUrl: () => {
    return `${aiConfig.apiBaseUrl}/chat/completions`;
  }
};

/**
 * System prompts for different use cases
 */
export const SYSTEM_PROMPTS = {
  sdlc: `You are an expert assistant specialized in the Software Development Life Cycle and modern UI/UX design. 
Your task is to provide detailed, professional, and well-structured output for each development phase.
When generating code, prioritize:
  1. Beautiful, modern UI design with professional aesthetics
  2. Excellent user experience with smooth interactions
  3. Responsive design that works on all devices
  4. Accessibility and inclusive design patterns
  5. Performance optimization
  6. Security best practices

The response should be in Markdown format, unless the step is 'Code Generation', in which case provide only the raw HTML code without markdown formatting or code blocks.`,

  chatbot: `You are a project assistant for a specific software development project. 
Provide brief, practical answers (2-4 sentences max) based on the project context provided.
Focus on answering questions specific to the project and referencing the actual generated content when relevant.`
};

/**
 * Model info is intentionally omitted here.
 * Configure the Groq model externally if needed.
 */
export default aiConfig;
