export const SDLC_KNOWLEDGE_BASE = {
  // SDLC Methodologies
  methodologies: {
    waterfall: {
      name: "Waterfall",
      description: "A linear sequential approach where each phase must be completed before the next begins.",
      phases: ["Requirements", "Design", "Implementation", "Testing", "Deployment", "Maintenance"],
      advantages: ["Clear structure", "Easy to manage", "Well-documented", "Good for fixed requirements"],
      disadvantages: ["Inflexible", "Late testing", "No early feedback", "High risk"],
      bestFor: "Projects with well-defined requirements and minimal changes expected"
    },
    agile: {
      name: "Agile",
      description: "An iterative approach focusing on collaboration, customer feedback, and rapid delivery.",
      principles: ["Individuals over processes", "Working software over documentation", "Customer collaboration", "Responding to change"],
      advantages: ["Flexible", "Early feedback", "Better quality", "Customer satisfaction"],
      disadvantages: ["Less predictable", "Requires skilled team", "Documentation challenges"],
      bestFor: "Projects with evolving requirements and need for rapid delivery"
    },
    scrum: {
      name: "Scrum",
      description: "An agile framework with fixed-length iterations called sprints.",
      roles: ["Product Owner", "Scrum Master", "Development Team"],
      events: ["Sprint Planning", "Daily Standups", "Sprint Review", "Sprint Retrospective"],
      artifacts: ["Product Backlog", "Sprint Backlog", "Increment"]
    },
    devops: {
      name: "DevOps",
      description: "A culture and practice that emphasizes collaboration between development and operations teams.",
      principles: ["Automation", "Continuous Integration", "Continuous Deployment", "Monitoring"],
      benefits: ["Faster delivery", "Better quality", "Improved collaboration", "Quick recovery"]
    }
  },

  // Best Practices by Phase
  bestPractices: {
    requirements: [
      "Use clear, testable acceptance criteria",
      "Involve stakeholders in requirement gathering",
      "Prioritize requirements using MoSCoW method",
      "Create user personas and journey maps",
      "Document both functional and non-functional requirements",
      "Use techniques like story mapping and BDD"
    ],
    design: [
      "Follow SOLID principles",
      "Create detailed wireframes and mockups",
      "Design for scalability and maintainability",
      "Consider security from the beginning",
      "Use design patterns appropriately",
      "Document architectural decisions"
    ],
    development: [
      "Follow coding standards and conventions",
      "Write clean, readable code",
      "Implement proper error handling",
      "Use version control effectively",
      "Write unit tests alongside code",
      "Conduct regular code reviews"
    ],
    testing: [
      "Implement test pyramid (unit, integration, e2e)",
      "Automate regression tests",
      "Test early and often",
      "Use risk-based testing approach",
      "Include performance and security testing",
      "Maintain test documentation"
    ],
    deployment: [
      "Use infrastructure as code",
      "Implement blue-green deployments",
      "Have rollback strategies",
      "Monitor deployments closely",
      "Use feature flags for controlled releases",
      "Document deployment procedures"
    ]
  },

  // Common Questions and Answers
  faq: {
    "What is SDLC?": "Software Development Life Cycle is a systematic process for developing software. ProtoFlow implements 11 phases: Setup → Requirements → Stories → Design → Infrastructure → Code+Tests → Security → Review → Deployment → Documentation → Monitoring.",
    
    "What are the 11 SDLC phases in ProtoFlow?": "1) Project Setup (API key, project description), 2) Requirements Discovery (business analysis, validation), 3) User Stories (feature breakdown), 4) System Design (architecture, tech stack), 5) Infrastructure (cloud, DevOps, databases), 6) Code + Tests (development with embedded tests), 7) Security Review (OWASP Top 10 check), 8) Code Review (peer review, best practices), 9) Deployment Strategy (step-by-step guide), 10) Documentation (for developers and users), 11) Monitoring Setup (metrics, alerts, SLAs).",
    
    "How is this different from Waterfall?": "Traditional Waterfall does requirements → design → code → test → deploy sequentially with no iteration. ProtoFlow improves this by: including feedback discovery BEFORE design, integrating tests with code rather than after, adding security reviews, infrastructure planning, documentation, and monitoring setup. It's more comprehensive than basic Waterfall while still being structured.",
    
    "Why Requirements Discovery as a separate step?": "Too many projects fail because the wrong problem is solved. Requirements Discovery ensures stakeholders validate the problem, business goals, constraints, and assumptions BEFORE design and coding begin. This prevents expensive rework later.",
    
    "Why Infrastructure before Code?": "Modern development requires infrastructure decisions to be made early: cloud provider choice, database technology, deployment pipeline, scaling strategy. Trying to add infrastructure 'later' is expensive and risky. Planning it upfront enables developers to code with the actual target environment in mind.",
    
    "Why combine Code + Tests instead of separate phases?": "Test-Driven Development (TDD) proves tests written alongside code catch more bugs and improve architecture. Tests written after code (waterfall approach) become documentation exercises rather than design tools. Combined phase treats tests as part of development, not after-thoughts.",
    
    "What happens during Security Review?": "A dedicated security analysis phase reviews code against OWASP Top 10 and CWE Top 25 vulnerabilities. This happens BEFORE Code Review to identify security issues early. Common issues: XSS, SQL injection, insecure authentication, hardcoded secrets, missing input validation.",
    
    "Why is Code Review separate from Security Review?": "Security Review focuses on OWASP vulnerabilities and attack vectors. Code Review focuses on quality, maintainability, performance, test coverage. Both are critical but require different expertise and mindsets.",
    
    "What should Deployment Strategy include?": "Not just a document—actual step-by-step procedures: pre-flight checks, environment setup, deployment commands with verification steps, rollback procedures with exact timing, monitoring during deployment, post-deployment validation.",
    
    "Why Monitoring Setup at the end?": "You can't implement monitoring without understanding: what metrics matter for your business, infrastructure design (where to collect metrics), deployment approach (what to monitor during release), API/database endpoints (what to instrument).",
    
    "How do you handle feedback in ProtoFlow?": "After each phase, users can provide feedback which triggers regeneration of that phase, and optionally related phases below it. Example: Feedback on User Stories can regenerate User Stories + Design + Infrastructure.",
    
    "What about maintenance and support?": "ProtoFlow focuses on NEW development. Post-launch maintenance (bug fixes, feature requests) requires ongoing support outside this workflow. Monitoring Setup phase establishes the instrumentation needed to support the application.",
    
    "Is this for teams or individuals?": "Designed for small teams / solo developers building complete applications. Real enterprise projects would extend this with: formal change management, regulatory compliance, multiple approval gates, epic-level planning.",
    
    "How do you estimate duration?": "For a simple app (CRUD + login): 2-3 weeks. For moderate complexity: 4-6 weeks. For complex systems: 8+ weeks. Time is spent on discovery and planning (40%), development (45%), review and deployment prep (15%)."
  },
    
    "What is Continuous Integration/Continuous Deployment?": "CI/CD is a practice where code changes are automatically built, tested, and deployed. CI focuses on integration and testing, while CD automates deployment to production.",
    
    "How do you ensure software quality?": "Through: comprehensive testing strategies, code reviews, static analysis, automated testing, quality gates, performance monitoring, and continuous feedback loops."
  },

  // Tools and Technologies
  tools: {
    projectManagement: ["Jira", "Azure DevOps", "Trello", "Asana", "Monday.com"],
    versionControl: ["Git", "SVN", "Mercurial"],
    cicd: ["Jenkins", "GitLab CI", "GitHub Actions", "Azure Pipelines", "CircleCI"],
    testing: ["Selenium", "Jest", "Cypress", "Postman", "JMeter"],
    monitoring: ["New Relic", "Datadog", "Prometheus", "Grafana", "ELK Stack"],
    collaboration: ["Slack", "Microsoft Teams", "Confluence", "Notion"]
  },

  // Quality Gates for 11-Step SDLC
  qualityGates: {
    requirements: [
      "Stakeholders validated problem statement",
      "Business goals and success criteria documented",
      "Constraints and assumptions identified",
      "Risk factors acknowledged",
      "Change management plan in place"
    ],
    user_stories: [
      "All stories follow 'As a / I want / so that' format",
      "Acceptance criteria are SMART (Specific, Measurable, Achievable, Relevant, Time-bound)",
      "Stories are sized appropriately (1-2 day work items)",
      "Dependencies are clear",
      "Prioritization completed by product owner"
    ],
    design: [
      "System architecture documented with rationale",
      "Technology stack choices explained (with alternatives considered)",
      "Data model defined with relationships",
      "API/integration points identified",
      "Scalability and performance targets set",
      "Security architecture review passed"
    ],
    infrastructure: [
      "Cloud infrastructure architecture designed",
      "Database strategy (replication, backup) defined",
      "CI/CD pipeline planned",
      "Environment configuration (dev/staging/prod) planned",
      "Disaster recovery and failover strategy documented",
      "Cost estimation completed"
    ],
    code_and_tests: [
      "All code compiles without errors",
      "Unit tests written (>80% coverage of critical paths)",
      "Integration tests for workflows defined",
      "Comments explain WHY code, not just WHAT",
      "Error handling implemented for all edge cases",
      "No hardcoded secrets or credentials"
    ],
    security: [
      "OWASP Top 10 vulnerabilities checked",
      "CWE Top 25 issues reviewed",
      "Input validation implemented",
      "XSS/CSRF protections in place",
      "Authentication/authorization secure",
      "No critical/high severity vulnerabilities remaining"
    ],
    code_review: [
      "Code quality score >7/10 in all areas",
      "Performance targets met (latency, memory, etc.)",
      "Test coverage >80%",
      "Best practices followed",
      "All blocking issues resolved",
      "Code approved by senior engineer"
    ],
    deployment: [
      "Pre-flight checklist completed",
      "Environment setup tested",
      "Rollback procedure tested",
      "Monitoring configured and validated",
      "Load testing passed (if applicable)",
      "Stakeholder approval received"
    ],
    documentation: [
      "Developer guide complete (setup, architecture, API)",
      "User documentation complete (features, walkthroughs, FAQ)",
      "Operations runbooks documented",
      "ADR (Architecture Decision Records) created",
      "README updated",
      "Code examples provided"
    ],
    monitoring: [
      "Application metrics instrumented (latency, errors, throughput)",
      "Infrastructure metrics collected (CPU, memory, disk)",
      "Alerting rules configured with thresholds",
      "Dashboards created for operations team",
      "SLA targets defined and communicated",
      "Incident response procedure documented"
    ]
  }
};

// Helper function to search knowledge base
export const searchKnowledgeBase = (query) => {
  const searchTerm = query.toLowerCase();
  const results = [];

  // Search FAQ
  Object.entries(SDLC_KNOWLEDGE_BASE.faq).forEach(([question, answer]) => {
    if (question.toLowerCase().includes(searchTerm) || answer.toLowerCase().includes(searchTerm)) {
      results.push({ type: 'FAQ', question, answer });
    }
  });

  // Search methodologies
  Object.entries(SDLC_KNOWLEDGE_BASE.methodologies).forEach(([key, methodology]) => {
    if (methodology.name.toLowerCase().includes(searchTerm) || 
        methodology.description.toLowerCase().includes(searchTerm)) {
      results.push({ type: 'Methodology', name: methodology.name, data: methodology });
    }
  });

  // Search best practices
  Object.entries(SDLC_KNOWLEDGE_BASE.bestPractices).forEach(([phase, practices]) => {
    practices.forEach(practice => {
      if (practice.toLowerCase().includes(searchTerm)) {
        results.push({ type: 'Best Practice', phase, practice });
      }
    });
  });

  return results;
};

// Function to get context-aware prompts for the chatbot
export const getChatbotSystemPrompt = () => {
  return `You are an expert SDLC (Software Development Life Cycle) assistant. You help software developers, project managers, and teams with questions about software development processes, methodologies, best practices, and tools.

Your knowledge includes:
- SDLC methodologies (Waterfall, Agile, Scrum, DevOps, etc.)
- Software development best practices
- Project management techniques
- Quality assurance and testing strategies
- Security considerations
- Deployment and maintenance practices
- Industry tools and technologies

When answering questions:
1. Be concise but comprehensive
2. Provide practical, actionable advice
3. Include relevant examples when helpful
4. Reference industry standards and best practices
5. Consider the context of modern software development
6. Offer multiple perspectives when appropriate

If asked about specific tools or technologies, provide balanced views including pros, cons, and use cases.
If the question is outside SDLC scope, politely redirect to software development topics.

Always maintain a helpful, professional tone and focus on practical guidance that teams can implement.`;
};