/**
 * Diagram Context Builder
 * Injects relevant context from previous phases into diagram prompts
 * Ensures diagrams are consistent with generated content
 */

/**
 * Build enriched diagram 
 * prompt with context from previous phases
 * @param {string} diagramType - Type of diagram (mindmap, architecture, wireframe, flowchart)
 * @param {string} stepId - Current phase ID
 * @param {object} allGeneratedContent - All previously generated content
 * @param {string} basePrompt - Base diagram prompt template
 * @returns {string} Enriched prompt with context injected
 */
export function buildDiagramPrompt(diagramType, stepId, allGeneratedContent, basePrompt) {
  let enrichedPrompt = basePrompt;
  const contextMap = {};

  // Extract context based on diagram type and step
  switch (diagramType) {
    case 'mindmap':
      contextMap['requirements_summary'] = extractRequirementsForDiagram(allGeneratedContent);
      contextMap['user_stories_summary'] = extractUserStoriesForDiagram(allGeneratedContent);
      contextMap['design_summary'] = extractDesignForDiagram(allGeneratedContent);
      break;

    case 'architecture':
      contextMap['design_context'] = extractDesignForDiagram(allGeneratedContent);
      contextMap['infrastructure_context'] = extractInfrastructureForDiagram(allGeneratedContent);
      contextMap['tech_stack'] = extractTechStackForDiagram(allGeneratedContent);
      contextMap['requirements_summary'] = extractRequirementsForDiagram(allGeneratedContent);
      break;

    case 'wireframe':
      contextMap['user_stories_summary'] = extractUserStoriesForDiagram(allGeneratedContent);
      contextMap['design_context'] = extractDesignForDiagram(allGeneratedContent);
      contextMap['user_personas'] = extractUserPersonasForDiagram(allGeneratedContent);
      break;

    case 'flowchart':
      contextMap['workflow_context'] = extractWorkflowForDiagram(allGeneratedContent);
      contextMap['user_stories_summary'] = extractUserStoriesForDiagram(allGeneratedContent);
      contextMap['code_architecture'] = extractCodeArchitectureForDiagram(allGeneratedContent);
      break;

    default:
      break;
  }

  // Inject context into prompt
  for (const [key, value] of Object.entries(contextMap)) {
    const placeholder = `{${key}}`;
    if (enrichedPrompt.includes(placeholder) && value) {
      enrichedPrompt = enrichedPrompt.replace(placeholder, value);
    }
  }

  return enrichedPrompt;
}

/**
 * Check if content is meaningful and generated (not empty or template)
 * @param {string} content - Content to validate
 * @returns {boolean} True if content is meaningful
 */
export function isContentMeaningful(content) {
  if (!content || typeof content !== 'string') return false;
  
  const trimmed = content.trim();
  
  // Check minimum length
  if (trimmed.length < 50) return false;
  
  // Check if it's mostly placeholder text or template markers
  if (trimmed.includes('{') && trimmed.includes('}')) return false;
  if (trimmed === '[Content not generated yet]') return false;
  
  return true;
}

/**
 * Extract requirements context for diagrams (80-120 tokens)
 */
export function extractRequirementsForDiagram(allGeneratedContent) {
  if (!allGeneratedContent.requirements) return '';

  const content = allGeneratedContent.requirements;
  
  // Extract key requirements, constraints, success metrics
  const keyPoints = [];
  
  if (content.includes('Goals') || content.includes('goals')) {
    const goalMatch = content.match(/Goals[:\s]*([^.!?]+)/i);
    if (goalMatch) keyPoints.push(`Primary Goals: ${goalMatch[1].trim().substring(0, 100)}`);
  }

  if (content.includes('Constraints') || content.includes('constraints')) {
    const constraintMatch = content.match(/Constraints[:\s]*([^.!?]+)/i);
    if (constraintMatch) keyPoints.push(`Key Constraints: ${constraintMatch[1].trim().substring(0, 80)}`);
  }

  if (content.includes('Success Metrics') || content.includes('success metrics')) {
    const metricsMatch = content.match(/Success Metrics[:\s]*([^.!?]+)/i);
    if (metricsMatch) keyPoints.push(`Success Metrics: ${metricsMatch[1].trim().substring(0, 80)}`);
  }

  // If no structured extraction, summarize first 150 chars
  if (keyPoints.length === 0) {
    return content.substring(0, 150) + '...';
  }

  return keyPoints.join(' | ');
}

/**
 * Extract user stories context for diagrams (100-150 tokens)
 */
export function extractUserStoriesForDiagram(allGeneratedContent) {
  if (!allGeneratedContent.user_stories) return '';

  const content = allGeneratedContent.user_stories;
  const lines = content.split('\n').filter(l => l.trim());
  
  // Extract key user stories (first 5 most important)
  const stories = lines
    .filter(l => l.includes('As a') || l.includes('User can') || l.includes('Story'))
    .slice(0, 5)
    .map(l => l.trim().substring(0, 100))
    .join(' | ');

  return stories || content.substring(0, 150) + '...';
}

/**
 * Extract design context for diagrams (100-150 tokens)
 */
export function extractDesignForDiagram(allGeneratedContent) {
  if (!allGeneratedContent.design_docs) return '';

  const content = allGeneratedContent.design_docs;
  
  const keyPoints = [];

  // Extract architecture type
  if (content.includes('MVC') || content.includes('microservices') || content.includes('monolithic')) {
    const archMatch = content.match(/(MVC|microservices|monolithic|serverless|event-driven)/i);
    if (archMatch) keyPoints.push(`Architecture: ${archMatch[0]}`);
  }

  // Extract key components
  if (content.includes('Component') || content.includes('component')) {
    const componentMatches = content.match(/[A-Z][a-z]+ (Component|Service|Module)/g);
    if (componentMatches) {
      keyPoints.push(`Key Components: ${componentMatches.slice(0, 3).join(', ')}`);
    }
  }

  // Extract tech stack decisions
  if (content.includes('Database') || content.includes('database')) {
    const dbMatch = content.match(/(PostgreSQL|MongoDB|Firebase|DynamoDB|MySQL)/);
    if (dbMatch) keyPoints.push(`Database: ${dbMatch[0]}`);
  }

  return keyPoints.length > 0 
    ? keyPoints.join(' | ') 
    : content.substring(0, 150) + '...';
}

/**
 * Extract infrastructure context for diagrams (100-150 tokens)
 */
export function extractInfrastructureForDiagram(allGeneratedContent) {
  if (!allGeneratedContent.infrastructure) return '';

  const content = allGeneratedContent.infrastructure;
  
  const keyPoints = [];

  // Cloud provider
  if (content.includes('AWS') || content.includes('GCP') || content.includes('Azure')) {
    const cloudMatch = content.match(/(AWS|GCP|Azure|DigitalOcean|Heroku)/);
    if (cloudMatch) keyPoints.push(`Cloud: ${cloudMatch[0]}`);
  }

  // Environments
  if (content.includes('Dev') || content.includes('Prod')) {
    keyPoints.push('Environments: Dev, Staging, Production');
  }

  // Scaling strategy
  if (content.includes('horizontal') || content.includes('vertical')) {
    const scalingMatch = content.match(/(horizontal|vertical) scal/i);
    if (scalingMatch) keyPoints.push(`Scaling: ${scalingMatch[1]} scaling`);
  }

  return keyPoints.length > 0 
    ? keyPoints.join(' | ') 
    : content.substring(0, 150) + '...';
}

/**
 * Extract tech stack for diagrams (80-120 tokens)
 */
export function extractTechStackForDiagram(allGeneratedContent) {
  const designContent = allGeneratedContent.design_docs || '';
  const infraContent = allGeneratedContent.infrastructure || '';

  const techPoints = [];
  
  // Frontend
  const frontendMatch = (designContent + infraContent).match(/(React|Vue|Angular|Next\.js|Svelte)/);
  if (frontendMatch) techPoints.push(`Frontend: ${frontendMatch[0]}`);

  // Backend
  const backendMatch = (designContent + infraContent).match(/(Node\.js|Python|Java|Go|Rust|C#)/);
  if (backendMatch) techPoints.push(`Backend: ${backendMatch[0]}`);

  // Database
  const dbMatch = (designContent + infraContent).match(/(PostgreSQL|MongoDB|Redis|DynamoDB)/);
  if (dbMatch) techPoints.push(`DB: ${dbMatch[0]}`);

  return techPoints.join(' | ') || 'See design and infrastructure phases';
}

/**
 * Extract user personas for diagrams (60-100 tokens)
 */
export function extractUserPersonasForDiagram(allGeneratedContent) {
  const requirements = allGeneratedContent.requirements || '';
  const userStories = allGeneratedContent.user_stories || '';
  
  const content = requirements + ' ' + userStories;

  // Look for user types mentioned
  const personas = [];
  const userMatches = content.match(/(?:user|admin|customer|guest|visitor|manager|developer)[s]?/gi);
  
  if (userMatches) {
    const uniqueUsers = [...new Set(userMatches.map(u => u.toLowerCase()))].slice(0, 4);
    personas.push(`User types: ${uniqueUsers.join(', ')}`);
  }

  return personas.length > 0 ? personas.join(' | ') : 'Multiple user types identified in user stories';
}

/**
 * Extract workflow context for diagrams (100-150 tokens)
 */
export function extractWorkflowForDiagram(allGeneratedContent) {
  const userStories = allGeneratedContent.user_stories || '';
  const codeContent = allGeneratedContent.code_generation || '';

  const workflow = [];

  // Extract main user flows from stories
  const flowMatches = userStories.match(/(?:user|customer).*?(?:can|should|will).{0,150}[.!?]/gi);
  if (flowMatches) {
    workflow.push(`Main flows: ${flowMatches.slice(0, 3).map(f => f.trim().substring(0, 60)).join('; ')}`);
  }

  // Extract code organization if available
  if (codeContent.includes('function') || codeContent.includes('export')) {
    workflow.push('Based on generated code structure');
  }

  return workflow.length > 0 
    ? workflow.join(' | ') 
    : 'User stories define workflow steps';
}

/**
 * Extract code architecture for diagrams (100-150 tokens)
 */
export function extractCodeArchitectureForDiagram(allGeneratedContent) {
  const codeContent = allGeneratedContent.code_generation || '';

  if (!codeContent) return '';

  const architecture = [];

  // Extract modules/components from code
  const componentMatches = codeContent.match(/(?:class|component|function)\s+([A-Z][a-zA-Z]+)/g);
  if (componentMatches) {
    const components = [...new Set(componentMatches)].slice(0, 5);
    architecture.push(`Components: ${components.join(', ')}`);
  }

  // Extract patterns
  if (codeContent.includes('async') || codeContent.includes('Promise')) {
    architecture.push('Async handling with Promises/async-await');
  }

  if (codeContent.includes('state') || codeContent.includes('useState')) {
    architecture.push('State management integrated');
  }

  return architecture.length > 0 
    ? architecture.join(' | ') 
    : 'Based on generated code implementation';
}

/**
 * Get diagram types available for a given step
 */
export function getDiagramTypesForStep(stepId) {
  const diagramMap = {
    'requirements': ['mindmap'],
    'user_stories': ['mindmap', 'wireframe', 'flowchart'],
    'design_docs': ['architecture', 'wireframe', 'mindmap'],
    'infrastructure': ['architecture'],
    'code_generation': ['flowchart'],
    'security_review': ['mindmap'],
    'deployment': ['architecture', 'flowchart'],
    'documentation': ['mindmap'],
    'monitoring': ['architecture']
  };

  return diagramMap[stepId] || ['mindmap'];
}

/**
 * Get context requirements for a diagram type
 */
export function getDiagramContextRequirements(diagramType) {
  const requirements = {
    'mindmap': ['requirements', 'user_stories', 'design_docs'],
    'architecture': ['design_docs', 'infrastructure'],
    'wireframe': ['user_stories', 'design_docs'],
    'flowchart': ['user_stories', 'code_generation']
  };

  return requirements[diagramType] || [];
}
