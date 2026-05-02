/**
 * Phase Context Builder
 * Intelligently injects previous phase outputs as context into prompts
 * Reduces token usage while maintaining workflow coherence
 */

import { PHASE_DEPENDENCIES, SUMMARY_EXTRACTORS, getPhaseContextNeeds } from './phaseConfig';

/**
 * Build enriched context for a phase based on all previous outputs
 * Returns the prompt with injected context
 */
export function buildEnrichedPrompt(stepId, basePrompt, allGeneratedContent) {
  let enrichedPrompt = basePrompt;
  const contextNeeds = getPhaseContextNeeds(stepId);

  // Inject context from each dependency
  for (const need of contextNeeds) {
    const depContent = allGeneratedContent[need.phase];
    
    if (depContent && depContent.trim().length > 0) {
      let contextToInject;

      // For code phases, use full output; for others, use summaries
      if (need.contextType === 'full') {
        contextToInject = depContent;
      } else {
        // Use summary extractor for this phase
        const summaryExtractor = SUMMARY_EXTRACTORS[need.phase];
        contextToInject = summaryExtractor 
          ? summaryExtractor(depContent) 
          : depContent.slice(0, 200); // Fallback: first 200 chars
      }

      // Inject into prompt with clear section marking
      enrichedPrompt = enrichedPrompt.replace(
        need.placeholder,
        `\n\n--- Context from ${need.phase} ---\n${contextToInject}\n--- End Context ---\n`
      );
    } else {
      // If dependency not yet generated, remove the placeholder
      enrichedPrompt = enrichedPrompt.replace(need.placeholder, '');
    }
  }

  return enrichedPrompt;
}

/**
 * Extract key summary from any phase output
 * Useful for logging/UI display
 */
export function getPhasesSummary(stepId, content) {
  const extractor = SUMMARY_EXTRACTORS[stepId];
  return extractor ? extractor(content) : content.slice(0, 300);
}

/**
 * Check if a phase has sufficient context from dependencies
 * Returns {sufficient: boolean, missingDeps: string[]}
 */
export function checkPhaseReadiness(stepId, allGeneratedContent) {
  const dependencies = PHASE_DEPENDENCIES[stepId]?.dependsOn || [];
  const missingDeps = [];

  // Optional: some phases have softer requirements
  const hardDependencies = {
    security_review: ['code_generation'], // Can't review without code
    code_review: ['code_generation'], // Can't review without code
    code_generation: ['design_docs'], // Should have design first
    infrastructure: ['design_docs'], // Should have design first
  };

  const hardDeps = hardDependencies[stepId] || [];
  
  for (const dep of hardDeps) {
    if (!allGeneratedContent[dep] || allGeneratedContent[dep].trim().length === 0) {
      missingDeps.push(dep);
    }
  }

  return {
    sufficient: missingDeps.length === 0,
    missingDeps,
    message: missingDeps.length > 0 
      ? `Please complete: ${missingDeps.join(', ')}` 
      : 'Ready to generate',
  };
}

/**
 * Extract key decision points from all phases for documentation
 */
export function extractKeyDecisions(allGeneratedContent) {
  const decisions = {
    requirements: {
      goals: [],
      constraints: [],
      risks: [],
    },
    design: {
      architecture: '',
      techStack: [],
    },
    infrastructure: {
      cloudProvider: '',
      databases: [],
    },
    deployment: {
      strategy: '',
    },
  };

  // Try to extract from content if available
  if (allGeneratedContent.requirements) {
    const reqLines = allGeneratedContent.requirements.split('\n');
    decisions.requirements.goals = reqLines
      .filter(l => l.includes('Goal') || l.includes('goal'))
      .slice(0, 3)
      .map(l => l.trim());
  }

  if (allGeneratedContent.design_docs) {
    const designLines = allGeneratedContent.design_docs.split('\n');
    decisions.design.architecture = designLines
      .find(l => l.includes('Architecture') || l.includes('Pattern')) || '';
    decisions.design.techStack = designLines
      .filter(l => l.includes('React') || l.includes('Node') || l.includes('Database'))
      .slice(0, 4);
  }

  if (allGeneratedContent.infrastructure) {
    const infraLines = allGeneratedContent.infrastructure.split('\n');
    decisions.infrastructure.cloudProvider = infraLines
      .find(l => l.includes('AWS') || l.includes('Azure') || l.includes('GCP')) || '';
    decisions.infrastructure.databases = infraLines
      .filter(l => l.includes('Database') || l.includes('Postgres') || l.includes('MongoDB'))
      .slice(0, 2);
  }

  if (allGeneratedContent.deployment) {
    const deployLines = allGeneratedContent.deployment.split('\n');
    decisions.deployment.strategy = deployLines
      .find(l => l.includes('Blue-Green') || l.includes('Canary') || l.includes('Rolling')) || '';
  }

  return decisions;
}

/**
 * Log context injection for debugging
 */
export function debugLogContextInjection(stepId, contextNeeds, injectedPrompt) {
  if (typeof window !== 'undefined' && window.DEBUG_WORKFLOW) {
    console.group(`🔗 Context Injection for ${stepId}`);
    console.log('Dependencies:', contextNeeds.map(n => n.phase));
    console.log('Injected prompt length:', injectedPrompt.length);
    console.log('Full prompt:', injectedPrompt);
    console.groupEnd();
  }
}
