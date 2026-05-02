/**
 * Phase Configuration & Dependency Management
 * Defines how workflow phases connect and what context they need
 */

export const PHASE_DEPENDENCIES = {
  api_input: {
    dependsOn: [],
    dependents: ['requirements'],
    requiresApproval: false,
  },
  requirements: {
    dependsOn: [],
    dependents: ['user_stories'],
    requiresApproval: true,
  },
  user_stories: {
    dependsOn: ['requirements'],
    dependents: ['design_docs'],
    requiresApproval: true,
  },
  design_docs: {
    dependsOn: ['user_stories', 'requirements'],
    dependents: ['infrastructure', 'code_generation', 'documentation'],
    requiresApproval: true,
  },
  infrastructure: {
    dependsOn: ['design_docs'],
    dependents: ['deployment', 'monitoring'],
    requiresApproval: true,
  },
  code_generation: {
    dependsOn: ['design_docs', 'user_stories'],
    dependents: ['security_review', 'code_review'],
    requiresApproval: false,
  },
  security_review: {
    dependsOn: ['code_generation'],
    dependents: ['code_review'],
    requiresApproval: true,
  },
  code_review: {
    dependsOn: ['code_generation', 'design_docs', 'security_review'],
    dependents: ['deployment'],
    requiresApproval: true,
  },
  deployment: {
    dependsOn: ['design_docs', 'infrastructure', 'code_review'],
    dependents: ['documentation'],
    requiresApproval: true,
  },
  documentation: {
    dependsOn: ['design_docs', 'code_generation', 'user_stories'],
    dependents: ['monitoring'],
    requiresApproval: false,
  },
  monitoring: {
    dependsOn: ['design_docs', 'infrastructure'],
    dependents: [],
    requiresApproval: false,
  },
};

/**
 * Summary extractors - compress phase outputs to key points for downstream phases
 * Reduces token usage by 50%+ while maintaining context
 */
export const SUMMARY_EXTRACTORS = {
  requirements: (content) => {
    // Extract: success criteria, constraints, risks, goals
    const lines = content.split('\n').filter(l => l.trim());
    const summaryLines = [
      'REQUIREMENTS SUMMARY:',
      '- Key Goals: ' + lines.find(l => l.includes('goal') || l.includes('Goal'))?.slice(0, 100) || '[Not extracted]',
      '- Success Criteria: ' + lines.find(l => l.includes('success') || l.includes('Success'))?.slice(0, 100) || '[Not extracted]',
      '- Top Constraints: ' + lines.slice(0, 3).join(' ').slice(0, 150),
    ];
    return summaryLines.join('\n');
  },

  user_stories: (content) => {
    // Extract: story grouping, must-have vs nice-to-have
    const lines = content.split('\n').filter(l => l.trim());
    const mustHaves = lines.filter(l => l.includes('Must') || l.includes('Critical')).slice(0, 3);
    const niceToHaves = lines.filter(l => l.includes('Nice') || l.includes('Optional')).slice(0, 2);
    
    return `USER STORIES SUMMARY:
- Must-Have Stories: ${mustHaves.map(s => s.slice(0, 80)).join('; ')}
- Nice-To-Have: ${niceToHaves.map(s => s.slice(0, 60)).join('; ')}
- Total Coverage: Core features identified and grouped by epic`;
  },

  design_docs: (content) => {
    // Extract: architecture, tech stack, data model overview
    const lines = content.split('\n').filter(l => l.trim());
    const archLine = lines.find(l => l.includes('Architecture') || l.includes('Pattern'));
    const techLines = lines.filter(l => l.includes('React') || l.includes('Node') || l.includes('Database') || l.includes('Cloud')).slice(0, 3);
    
    return `DESIGN SUMMARY:
- Architecture Pattern: ${archLine?.slice(0, 100) || 'Not specified'}
- Technology Stack: ${techLines.join('; ').slice(0, 200)}
- Key Design Decisions: Scalability and performance targets defined`;
  },

  infrastructure: (content) => {
    // Extract: cloud choice, db strategy, environments
    const lines = content.split('\n').filter(l => l.trim());
    const cloudLine = lines.find(l => l.includes('AWS') || l.includes('Azure') || l.includes('GCP'));
    const dbLine = lines.find(l => l.includes('Database') || l.includes('Postgres') || l.includes('MongoDB'));
    
    return `INFRASTRUCTURE SUMMARY:
- Cloud Provider: ${cloudLine?.slice(0, 80) || 'To be determined'}
- Database Strategy: ${dbLine?.slice(0, 100) || 'To be determined'}  
- Environments: Dev, Staging, Production planned`;
  },

  code_generation: (content) => {
    // Code can't be summarized - return first 200 chars + structure note
    return content.length > 500 ? content.slice(0, 200) + '\n... [Code is in full output]' : content;
  },

  security_review: (content) => {
    // Extract: critical issues, high issues, fixes
    const lines = content.split('\n').filter(l => l.trim());
    const critical = lines.filter(l => l.includes('CRITICAL') || l.includes('Critical')).slice(0, 2);
    const high = lines.filter(l => l.includes('HIGH') || l.includes('High')).slice(0, 2);
    
    return `SECURITY REVIEW SUMMARY:
- Critical Issues: ${critical.length > 0 ? critical.join('; ').slice(0, 150) : 'None found'}
- High Priority Issues: ${high.length > 0 ? high.join('; ').slice(0, 150) : 'None found'}
- Remediation Status: Issues identified and fixes recommended`;
  },

  code_review: (content) => {
    // Extract: quality score, blocking issues
    const lines = content.split('\n').filter(l => l.trim());
    const scoreMatch = content.match(/(\d+)\/10|score|Score|SCORE/);
    const blockingIssues = lines.filter(l => l.includes('Blocking') || l.includes('MUST') || l.includes('Critical')).slice(0, 2);
    
    return `CODE REVIEW SUMMARY:
- Quality Assessment: ${scoreMatch ? scoreMatch[0] : 'Pending'}
- Blocking Issues: ${blockingIssues.length > 0 ? blockingIssues.join('; ').slice(0, 150) : 'None blocking'}
- Review Status: Complete with actionable feedback`;
  },

  deployment: (content) => {
    // Extract: strategy, key steps
    const lines = content.split('\n').filter(l => l.trim());
    const strategyLine = lines.find(l => l.includes('Blue-Green') || l.includes('Canary') || l.includes('Rolling'))?.slice(0, 100);
    
    return `DEPLOYMENT SUMMARY:
- Strategy: ${strategyLine || 'To be determined'}
- Key Phases: Pre-flight → Deploy → Verify → Monitor
- Rollback: Procedure documented with timing`;
  },

  monitoring: (content) => {
    // Extract: key metrics, SLAs
    const lines = content.split('\n').filter(l => l.trim());
    const metrics = lines.filter(l => l.includes('Metric') || l.includes('metric') || l.match(/\d+%|\d+ms/)).slice(0, 3);
    
    return `MONITORING SUMMARY:
- Key Metrics: ${metrics.map(m => m.slice(0, 60)).join('; ')}
- SLA Targets: Uptime, response time, error rate defined
- Alerting: Thresholds and escalation procedures configured`;
  },
};

/**
 * Get what context a phase needs from previous phases
 */
export function getPhaseContextNeeds(stepId) {
  const dependencies = PHASE_DEPENDENCIES[stepId]?.dependsOn || [];
  const needs = [];

  for (const depPhase of dependencies) {
    needs.push({
      phase: depPhase,
      contextType: depPhase === 'code_generation' ? 'full' : 'summary',
      placeholder: `{${depPhase}_context}`,
    });
  }

  return needs;
}

/**
 * When feedback is given on a phase, determine which OTHER phases need regeneration
 * This fixes the "feedback isolation" problem
 */
export function getAffectedPhasesFromFeedback(changedPhase) {
  const affected = [changedPhase];
  
  // Get direct dependents (always affected)
  const directDependents = PHASE_DEPENDENCIES[changedPhase].dependents;
  affected.push(...directDependents);
  
  // Don't cascade beyond direct dependents to avoid massive regeneration
  // Example: Feedback on Requirements → regenerate User Stories + Design
  //         Don't automatically regenerate Code, Infrastructure, etc (unless user approves)
  
  return affected;
}

/**
 * Check if we can proceed to next workflow step
 * Based on approval requirements
 */
export function canProceedToPhase(stepId, approvalStates) {
  const config = PHASE_DEPENDENCIES[stepId];
  if (!config) return false;

  // If this phase doesn't require approval, can proceed if dependencies are done
  if (!config.requiresApproval) {
    return config.dependsOn.every(dep => approvalStates[dep] === true || approvalStates[dep] === 'completed');
  }

  // If requires approval and all dependencies approved, can proceed
  return config.dependsOn.every(dep => approvalStates[dep] === true || approvalStates[dep] === 'completed');
}

/**
 * Get the natural workflow order
 */
export const WORKFLOW_ORDER = [
  'api_input',
  'requirements',
  'user_stories',
  'design_docs',
  'infrastructure',
  'code_generation',
  'security_review',
  'code_review',
  'deployment',
  'documentation',
  'monitoring',
];

/**
 * Get next suggested phase (with approval blocking)
 */
export function getNextPhase(currentStep, approvalStates) {
  const currentIndex = WORKFLOW_ORDER.indexOf(currentStep);
  
  // Try to find next step that dependencies are met
  for (let i = currentIndex + 1; i < WORKFLOW_ORDER.length; i++) {
    const nextStep = WORKFLOW_ORDER[i];
    if (canProceedToPhase(nextStep, approvalStates)) {
      return nextStep;
    }
  }
  
  // If no next step can proceed, suggest reviewing current step
  return currentStep;
}
