/**
 * Diagram Content Generator
 * Converts context from previous phases into actual diagram content
 * Makes diagrams dynamically populated based on previous work
 */

/**
 * Generate mindmap nodes from phase context
 * @param {string} stepId - Current phase ID
 * @param {object} allGeneratedContent - All previously generated content
 * @returns {object} { nodes: [], edges: [] } for mindmap
 */
export function generateMindmapContent(stepId, allGeneratedContent = {}) {
  const nodes = [];
  const edges = [];
  let nodeId = 1;

  // Root node based on phase
  const rootLabel = getRootLabelForPhase(stepId);
  nodes.push({
    id: '0',
    label: rootLabel,
    parent: null,
  });

  // Add branches based on context available
  switch (stepId) {
    case 'requirements':
      // From project description
      addRequirementsBranches(nodes, edges, allGeneratedContent, nodeId);
      break;

    case 'user_stories':
      // From requirements + user stories
      addUserStoriesBranches(nodes, edges, allGeneratedContent, nodeId);
      break;

    case 'design_docs':
      // From design context
      addDesignBranches(nodes, edges, allGeneratedContent, nodeId);
      break;

    case 'infrastructure':
      // From infrastructure context
      addInfrastructureBranches(nodes, edges, allGeneratedContent, nodeId);
      break;

    case 'security_review':
      // From security context
      addSecurityBranches(nodes, edges, allGeneratedContent, nodeId);
      break;

    default:
      // Basic structure for other phases
      addGenericBranches(nodes, edges, nodeId);
  }

  return { nodes, edges };
}

/**
 * Generate architecture diagram components from context
 * Creates project-specific architecture based on detected tech stack and requirements
 */
export function generateArchitectureContent(stepId, allGeneratedContent = {}) {
  const components = [];
  const connections = [];

  // Extract all relevant content
  const designContent = allGeneratedContent.design_docs || '';
  const infraContent = allGeneratedContent.infrastructure || '';
  const requirementsContent = allGeneratedContent.requirements || '';
  const fullContent = designContent + ' ' + infraContent + ' ' + requirementsContent;

  // Comprehensive tech stack detection
  const frontend = detectTech(fullContent, ['React', 'Vue', 'Angular', 'Next.js', 'Svelte', 'Flutter', 'Nuxt', 'Astro']);
  const backend = detectTech(fullContent, ['Node.js', 'Python', 'Java', 'Go', 'Rust', '.NET', 'C#', 'PHP', 'Ruby']);
  const database = detectTech(fullContent, ['PostgreSQL', 'MongoDB', 'Firebase', 'DynamoDB', 'MySQL', 'MariaDB', 'Cassandra', 'Oracle']);
  const cache = detectTech(fullContent, ['Redis', 'Memcached', 'Elasticsearch']);
  const queue = detectTech(fullContent, ['RabbitMQ', 'Kafka', 'SQS', 'Pub/Sub', 'Apache Pulsar']);
  const cloud = detectTech(fullContent, ['AWS', 'GCP', 'Azure', 'DigitalOcean', 'Heroku', 'Linode']);
  const auth = detectTech(fullContent, ['OAuth', 'JWT', 'Auth0', 'Okta', 'SAML', 'SSO']);
  const api = detectTech(fullContent, ['GraphQL', 'REST', 'gRPC', 'WebSocket']);

  let xPos = 0;
  const xSpacing = 150;
  let yPos = 100;

  // Frontend layer (leftmost)
  if (frontend) {
    components.push({
      id: 'frontend',
      label: `Frontend Client\n${frontend}`,
      layer: 'Presentation',
      x: xPos,
      y: yPos,
    });
  }

  // API Gateway / Load Balancer
  xPos += xSpacing;
  components.push({
    id: 'api_gateway',
    label: `API Gateway\n${api || 'REST'}`,
    layer: 'Application',
    x: xPos,
    y: yPos,
  });

  // Authentication Service
  xPos += xSpacing;
  if (auth) {
    components.push({
      id: 'auth_service',
      label: `Auth Service\n${auth}`,
      layer: 'Security',
      x: xPos,
      y: yPos - 50,
    });
  }

  // Backend / Application Server
  components.push({
    id: 'backend',
    label: `Application Server\n${backend || 'Backend'}`,
    layer: 'Application',
    x: xPos,
    y: yPos + 50,
  });

  // Cache layer (if detected or for performance)
  let cacheComponent = null;
  if (cache) {
    cacheComponent = {
      id: 'cache',
      label: `Cache\n${cache}`,
      layer: 'Data',
      x: xPos,
      y: yPos + 150,
    };
    components.push(cacheComponent);
  } else if (fullContent.toLowerCase().includes('cache') || fullContent.toLowerCase().includes('performance')) {
    cacheComponent = {
      id: 'cache',
      label: `Cache\nRedis`,
      layer: 'Data',
      x: xPos,
      y: yPos + 150,
    };
    components.push(cacheComponent);
  }

  // Message Queue (if detected for async processing)
  xPos += xSpacing;
  if (queue || fullContent.toLowerCase().includes('async') || fullContent.toLowerCase().includes('background')) {
    const queueTech = queue || 'Message Queue';
    components.push({
      id: 'message_queue',
      label: `Message Queue\n${queueTech}`,
      layer: 'Messaging',
      x: xPos,
      y: yPos - 100,
    });
  }

  // Database layer
  xPos += xSpacing;
  if (database) {
    components.push({
      id: 'database',
      label: `Database\n${database}`,
      layer: 'Data',
      x: xPos,
      y: yPos + 50,
    });
  }

  // Data Warehouse / Analytics (if mentioned)
  if (fullContent.toLowerCase().includes('analytics') || fullContent.toLowerCase().includes('reporting')) {
    components.push({
      id: 'analytics',
      label: `Analytics\nBig Query/Redshift`,
      layer: 'Analytics',
      x: xPos,
      y: yPos + 150,
    });
  }

  // Cloud Infrastructure
  xPos += xSpacing;
  if (cloud) {
    components.push({
      id: 'cloud_infra',
      label: `Cloud Platform\n${cloud}`,
      layer: 'Infrastructure',
      x: xPos,
      y: yPos,
    });
  }

  // Storage (if mentioned)
  if (fullContent.toLowerCase().includes('file') || fullContent.toLowerCase().includes('storage') || fullContent.toLowerCase().includes('s3')) {
    components.push({
      id: 'file_storage',
      label: `File Storage\n${cloud ? cloud + ' S3' : 'Storage'}`,
      layer: 'Infrastructure',
      x: xPos,
      y: yPos + 100,
    });
  }

  // CDN (if mentioned for global content)
  if (fullContent.toLowerCase().includes('cdn') || fullContent.toLowerCase().includes('global')) {
    components.push({
      id: 'cdn',
      label: `CDN\nCloudflare/CloudFront`,
      layer: 'Infrastructure',
      x: xPos - xSpacing * 2,
      y: yPos - 100,
    });
  }

  // Create connections based on detected components
  // Frontend to API Gateway
  if (components.findIndex(c => c.id === 'frontend') !== -1) {
    connections.push({ from: 'frontend', to: 'api_gateway', label: 'HTTP/REST' });
  }

  // Frontend to CDN (if exists)
  if (components.findIndex(c => c.id === 'cdn') !== -1) {
    connections.push({ from: 'frontend', to: 'cdn', label: 'Static Content' });
  }

  // API Gateway to Auth (if exists)
  if (components.findIndex(c => c.id === 'auth_service') !== -1) {
    connections.push({ from: 'api_gateway', to: 'auth_service', label: 'Token Validation' });
  }

  // API Gateway to Backend
  if (components.findIndex(c => c.id === 'backend') !== -1) {
    connections.push({ from: 'api_gateway', to: 'backend', label: 'Route Traffic' });
  }

  // Backend to Cache (if exists)
  if (components.findIndex(c => c.id === 'cache') !== -1) {
    connections.push({ from: 'backend', to: 'cache', label: 'Cache Check' });
  }

  // Backend to Message Queue (if exists)
  if (components.findIndex(c => c.id === 'message_queue') !== -1) {
    connections.push({ from: 'backend', to: 'message_queue', label: 'Async Tasks' });
  }

  // Backend to Database
  if (components.findIndex(c => c.id === 'database') !== -1) {
    connections.push({ from: 'backend', to: 'database', label: 'SQL Queries' });
  }

  // Cache to Database (cache miss)
  if (components.findIndex(c => c.id === 'cache') !== -1 && components.findIndex(c => c.id === 'database') !== -1) {
    connections.push({ from: 'cache', to: 'database', label: 'Miss Handler' });
  }

  // Backend to Analytics (if exists)
  if (components.findIndex(c => c.id === 'analytics') !== -1) {
    connections.push({ from: 'backend', to: 'analytics', label: 'Events Feed' });
  }

  // Backend to File Storage (if exists)
  if (components.findIndex(c => c.id === 'file_storage') !== -1) {
    connections.push({ from: 'backend', to: 'file_storage', label: 'Upload/Download' });
  }

  // Create connections based on detected components
  // Frontend to API Gateway
  if (components.findIndex(c => c.id === 'frontend') !== -1) {
    connections.push({ from: 'frontend', to: 'api_gateway', label: 'HTTP/REST' });
  }

  // Frontend to CDN (if exists)
  if (components.findIndex(c => c.id === 'cdn') !== -1) {
    connections.push({ from: 'frontend', to: 'cdn', label: 'Static Content' });
  }

  // API Gateway to Auth (if exists)
  if (components.findIndex(c => c.id === 'auth_service') !== -1) {
    connections.push({ from: 'api_gateway', to: 'auth_service', label: 'Token Validation' });
  }

  // API Gateway to Backend
  if (components.findIndex(c => c.id === 'backend') !== -1) {
    connections.push({ from: 'api_gateway', to: 'backend', label: 'Route Traffic' });
  }

  // Backend to Cache (if exists)
  if (components.findIndex(c => c.id === 'cache') !== -1) {
    connections.push({ from: 'backend', to: 'cache', label: 'Cache Check' });
  }

  // Backend to Message Queue (if exists)
  if (components.findIndex(c => c.id === 'message_queue') !== -1) {
    connections.push({ from: 'backend', to: 'message_queue', label: 'Async Tasks' });
  }

  // Backend to Database
  if (components.findIndex(c => c.id === 'database') !== -1) {
    connections.push({ from: 'backend', to: 'database', label: 'SQL Queries' });
  }

  // Cache to Database (cache miss)
  if (components.findIndex(c => c.id === 'cache') !== -1 && components.findIndex(c => c.id === 'database') !== -1) {
    connections.push({ from: 'cache', to: 'database', label: 'Miss Handler' });
  }

  // Backend to Analytics (if exists)
  if (components.findIndex(c => c.id === 'analytics') !== -1) {
    connections.push({ from: 'backend', to: 'analytics', label: 'Events Feed' });
  }

  // Backend to File Storage (if exists)
  if (components.findIndex(c => c.id === 'file_storage') !== -1) {
    connections.push({ from: 'backend', to: 'file_storage', label: 'Upload/Download' });
  }

  return { components, connections };
}

/**
 * Generate wireframe screens from context
 */
export function generateWireframeContent(stepId, allGeneratedContent = {}) {
  const screens = [];

  const userStoriesContent = allGeneratedContent.user_stories || '';
  const requirementsContent = allGeneratedContent.requirements || '';

  // Extract main features/pages
  const content = userStoriesContent + ' ' + requirementsContent;

  // Screen 1: Landing/Home
  screens.push({
    id: 'screen-1',
    name: 'Landing Screen',
    sections: [
      { type: 'header', label: 'Navigation' },
      { type: 'hero', label: 'Main CTA' },
      { type: 'features', label: 'Key Features' },
      { type: 'footer', label: 'Footer' },
    ],
  });

  // Screen 2: Main Feature
  if (
    content.toLowerCase().includes('dashboard') ||
    content.toLowerCase().includes('home') ||
    content.toLowerCase().includes('feed')
  ) {
    screens.push({
      id: 'screen-2',
      name: 'Dashboard/Home',
      sections: [
        { type: 'header', label: 'Navigation' },
        { type: 'sidebar', label: 'Navigation Menu' },
        { type: 'content', label: 'Main Content' },
      ],
    });
  }

  // Screen 3: Details/Profile
  if (
    content.toLowerCase().includes('profile') ||
    content.toLowerCase().includes('details') ||
    content.toLowerCase().includes('view')
  ) {
    screens.push({
      id: 'screen-3',
      name: 'Details Screen',
      sections: [
        { type: 'header', label: 'Title/Header' },
        { type: 'content', label: 'Details Content' },
        { type: 'actions', label: 'Action Buttons' },
      ],
    });
  }

  // Screen 4: Settings/Admin
  if (
    content.toLowerCase().includes('settings') ||
    content.toLowerCase().includes('admin') ||
    content.toLowerCase().includes('configuration')
  ) {
    screens.push({
      id: 'screen-4',
      name: 'Settings',
      sections: [
        { type: 'header', label: 'Settings Title' },
        { type: 'form', label: 'Configuration Options' },
        { type: 'actions', label: 'Save/Cancel' },
      ],
    });
  }

  // If not enough screens, add generic detail screen
  if (screens.length < 3) {
    screens.push({
      id: `screen-${screens.length + 1}`,
      name: 'Detail Screen',
      sections: [
        { type: 'header', label: 'Header' },
        { type: 'content', label: 'Content Area' },
        { type: 'actions', label: 'Actions' },
      ],
    });
  }

  return screens;
}

// ============ Helper Functions ============

function getRootLabelForPhase(stepId) {
  const labels = {
    requirements: 'Project Requirements & Goals',
    user_stories: 'User Features & Journeys',
    design_docs: 'System Architecture',
    infrastructure: 'Infrastructure & DevOps',
    security_review: 'Security Analysis',
    documentation: 'Documentation Structure',
    monitoring: 'Monitoring & Observability',
  };
  return labels[stepId] || 'Project Brainstorming';
}

function addRequirementsBranches(nodes, edges, content, startId) {
  // Main branches for requirements
  const branches = [
    { label: 'Goals & Objectives', children: ['Business Goals', 'User Needs', 'Success Metrics'] },
    { label: 'Constraints', children: ['Technical Limits', 'Budget', 'Timeline'] },
    { label: 'Stakeholders', children: ['Decision Makers', 'End Users', 'Teams'] },
    { label: 'Risks', children: ['Technical Risks', 'Business Risks', 'Mitigation'] },
  ];

  addBranchesToNodes(nodes, edges, branches);
}

function addUserStoriesBranches(nodes, edges, content, startId) {
  const branches = [
    { label: 'User Personas', children: ['Primary Users', 'Secondary Users', 'Admin'] },
    { label: 'Core Journeys', children: ['Getting Started', 'Main Feature', 'Advanced'] },
    { label: 'User Stories', children: ['Epic 1', 'Epic 2', 'Epic 3'] },
    { label: 'Acceptance', children: ['Functional', 'Non-Functional', 'Edge Cases'] },
  ];

  addBranchesToNodes(nodes, edges, branches);
}

function addDesignBranches(nodes, edges, content, startId) {
  const branches = [
    { label: 'Architecture', children: ['Pattern', 'Components', 'Data Flow'] },
    { label: 'Technology', children: ['Frontend', 'Backend', 'Database'] },
    { label: 'Design', children: ['Patterns', 'UI Framework', 'Styling'] },
    { label: 'Decisions', children: ['Trade-offs', 'Rationale', 'Alternatives'] },
  ];

  addBranchesToNodes(nodes, edges, branches);
}

function addInfrastructureBranches(nodes, edges, content, startId) {
  const branches = [
    { label: 'Cloud Setup', children: ['Region', 'Availability', 'Scalability'] },
    { label: 'Compute', children: ['Servers', 'Load Balancing', 'Containers'] },
    { label: 'Data', children: ['Databases', 'Storage', 'Caching'] },
    { label: 'DevOps', children: ['CI/CD', 'Monitoring', 'Logging'] },
  ];

  addBranchesToNodes(nodes, edges, branches);
}

function addSecurityBranches(nodes, edges, content, startId) {
  const branches = [
    { label: 'Vulnerabilities', children: ['OWASP Top 10', 'CWE Top 25', 'Custom'] },
    { label: 'Authentication', children: ['User Auth', 'API Auth', 'SSO'] },
    { label: 'Data Protection', children: ['Encryption', 'Compliance', 'Privacy'] },
    { label: 'Monitoring', children: ['Logging', 'Alerts', 'Audits'] },
  ];

  addBranchesToNodes(nodes, edges, branches);
}

function addGenericBranches(nodes, edges, startId) {
  const branches = [
    { label: 'Topic 1', children: ['Detail 1', 'Detail 2'] },
    { label: 'Topic 2', children: ['Detail 1', 'Detail 2'] },
  ];

  addBranchesToNodes(nodes, edges, branches);
}

function addBranchesToNodes(nodes, edges, branches) {
  let nodeId = 1;
  branches.forEach((branch, branchIdx) => {
    const branchId = String(nodeId++);
    nodes.push({
      id: branchId,
      label: branch.label,
      parent: '0',
    });
    edges.push({ from: '0', to: branchId });

    // Add children
    branch.children.forEach((child) => {
      const childId = String(nodeId++);
      nodes.push({
        id: childId,
        label: child,
        parent: branchId,
      });
      edges.push({ from: branchId, to: childId });
    });
  });
}

function detectTech(content, technologies) {
  for (const tech of technologies) {
    if (content.includes(tech)) {
      return tech;
    }
  }
  return null;
}
