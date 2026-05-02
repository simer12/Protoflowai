import { aiConfig, SYSTEM_PROMPTS } from './aiConfig';
import { STEP_API_CONFIG } from './apiConfig';

const GROQ_MODEL = 'llama-3.3-70b-versatile';

/**
 * Get token limit and temperature for a specific step
 * @param {string} stepLabel - The SDLC step label
 * @returns {Object} {maxTokens, temperature} for the step
 */
function getStepConfig(stepLabel) {
  // Map step labels to step IDs for config lookup
  const stepMap = {
    'Code Generation': 'code_generation',
    'Security Review': 'security_review',
    'Code Review': 'code_review',
  };
  
  const stepId = stepMap[stepLabel];
  const config = stepId ? STEP_API_CONFIG[stepId] : null;
  
  return {
    maxTokens: config?.maxTokens || 4096,
    temperature: config?.temperature ?? 0.7,
  };
}

/**
 * Generate content using the Groq API
 * @async
 * @param {string} prompt - The input prompt for content generation
 * @param {string} stepLabel - The SDLC step label (used for context and cleanup)
 * @param {string} apiKey - Groq API key for authentication
 * @returns {Promise<string>} Generated content from the AI model
 * @throws {Error} If the API call fails or returns an error
 * @deprecated Use apiSecure.js for secure API calls instead. This exposes API keys.
 */
export async function generateWithGroq(prompt, stepLabel, apiKey) {
  const systemPrompt = SYSTEM_PROMPTS.sdlc;
  const fullPrompt = `${systemPrompt}\n\nProject Context:\n${prompt}\n\nRequest:\n${prompt}`;

  try {
    const stepConfig = getStepConfig(stepLabel);
    
    const payload = {
      model: GROQ_MODEL,
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: fullPrompt
        }
      ],
      temperature: stepConfig.temperature,
      max_tokens: stepConfig.maxTokens
    };

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorBody = await response.json();
      const errorMessage = errorBody?.error?.message || 'Unknown error';
      throw new Error(`API Error: ${response.status} - ${errorMessage}`);
    }

    const result = await response.json();
    let content = result.choices[0].message.content;
    
    // Clean up code blocks for Code Generation step
    if (stepLabel === 'Code Generation') {
      content = content.replace(/^```html\s*/i, '').replace(/\s*```$/i, '');
      content = content.replace(/^```\s*/i, '').replace(/\s*```$/i, '');
    }
    
    console.log(`Successfully used model: ${GROQ_MODEL}`);
    return content;
  } catch (error) {
    console.error('Groq API call failed:', error);
    return `Error: Could not generate content. Please check your API key and network connection. Details: ${error.message}`;
  }
}

/**
 * @deprecated Use apiSecure.js for secure API calls instead. This exposes API keys.
 * Backward compatibility wrapper for generateWithGroq
 * @async
 * @param {string} prompt - The input prompt
 * @param {string} stepLabel - The SDLC step label
 * @param {string} apiKey - Groq API key
 * @returns {Promise<string>} Generated content
 */
export async function generateWithGemini(prompt, stepLabel, apiKey) {
  return generateWithGroq(prompt, stepLabel, apiKey);
}

/**
 * Generate a chat response based on project context
 * @async
 * @param {string} userMessage - The user's input message
 * @param {string} apiKey - Groq API key for authentication
 * @param {Object} [projectContext={}] - Optional project context
 * @param {string} projectContext.projectPrompt - Description of the project
 * @param {string} projectContext.currentStep - Current SDLC step
 * @param {Object} projectContext.generatedContent - Previously generated content
 * @param {Array} projectContext.workflowSteps - Available workflow steps
 * @returns {Promise<string>} Chat response from the AI model
 * @throws {Error} If the API call fails
 * @deprecated Use apiSecure.js for secure API calls instead
 */
export async function generateChatResponse(userMessage, apiKey, projectContext = {}) {
  const { projectPrompt, currentStep, generatedContent, workflowSteps } = projectContext;
  
  // Build project context string
  let contextString = '';
  if (projectPrompt) {
    contextString += `Project Description: ${projectPrompt}\n\n`;
  }
  
  if (currentStep) {
    const stepInfo = workflowSteps?.find(step => step.id === currentStep);
    contextString += `Current Step: ${stepInfo?.label || currentStep}\n\n`;
  }
  
  // Add relevant generated content
  if (generatedContent && Object.keys(generatedContent).length > 0) {
    contextString += 'Generated Project Content:\n';
    Object.entries(generatedContent).forEach(([stepId, content]) => {
      if (content && content.trim()) {
        const stepLabel = workflowSteps?.find(step => step.id === stepId)?.label || stepId;
        contextString += `${stepLabel}:\n${content.substring(0, 500)}${content.length > 500 ? '...' : ''}\n\n`;
      }
    });
  }

  const systemPrompt = SYSTEM_PROMPTS.chatbot;

  let userPrompt = systemPrompt;
  if (contextString) {
    userPrompt += `\n\nProject Context:\n${contextString}`;
  }
  userPrompt += `\nUser Question: ${userMessage}`;

  try {
    const payload = {
      model: GROQ_MODEL,
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: userPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1024
    };

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const errorBody = await response.json();
      const errorMessage = errorBody?.error?.message || 'Unknown error';
      throw new Error(`API Error: ${response.status} - ${errorMessage}`);
    }
    
    const result = await response.json();
    return result.choices[0].message.content;
  } catch (error) {
    console.error('Chat API call failed:', error);
    throw new Error(`Could not generate response. Please check your API key and network connection. Details: ${error.message}`);
  }
}

/**
 * Generate a download filename with timestamp
 * @param {string} prefix - Filename prefix (e.g., 'sdlc_workflow')
 * @param {string} projectPrompt - Project description to extract name from
 * @returns {string} Generated filename (without extension)
 * @example
 * const filename = getDownloadFilename('export', 'My awesome project');
 * // Returns: 'export_My_awesome__YYYY-MM-DDTHH-mm-ss-SSS'
 */
export function getDownloadFilename(prefix, projectPrompt) {
  const projectName = (projectPrompt ? projectPrompt.substring(0, 20).replace(/\s/g, '_') : 'project');
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
  return `${prefix}_${projectName}_${dateStr}`;
}

/**
 * Download content as a file to the user's device
 * @param {string} content - The file content to download
 * @param {string} mimeType - MIME type (e.g., 'text/markdown', 'application/json')
 * @param {string} fileName - The filename (should include extension)
 * @returns {void}
 * @example
 * downloadFile(markdownContent, 'text/markdown', 'project.md');
 */
export function downloadFile(content, mimeType, fileName) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}