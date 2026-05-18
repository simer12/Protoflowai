import { aiConfig, SYSTEM_PROMPTS } from './aiConfig';

const GROQ_MODEL = 'llama-3.3-70b-versatile';

export async function generateWithGroq(prompt, stepLabel, apiKey) {
  const systemPrompt = SYSTEM_PROMPTS.sdlc;
  const fullPrompt = `${systemPrompt}\n\nProject Context:\n${prompt}\n\nRequest:\n${prompt}`;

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
          content: fullPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2048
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

// Keep the original function name for backward compatibility
export async function generateWithGemini(prompt, stepLabel, apiKey) {
  return generateWithGroq(prompt, stepLabel, apiKey);
}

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

export function getDownloadFilename(prefix, projectPrompt) {
  const projectName = (projectPrompt ? projectPrompt.substring(0, 20).replace(/\s/g, '_') : 'project');
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
  return `${prefix}_${projectName}_${dateStr}`;
}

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