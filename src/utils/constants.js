export const WORKFLOW_STEPS = [
  { id: "api_input", label: "1. Project Setup", icon: "fa-cog", color: "#6c757d" },
  { id: "requirements", label: "2. Requirements Discovery", icon: "fa-magnifying-glass", color: "#3F51B5" },
  { id: "user_stories", label: "3. User Stories", icon: "fa-clipboard-list", color: "#4CAF50" },
  { id: "design_docs", label: "4. System Design", icon: "fa-drafting-compass", color: "#FF9800" },
  { id: "infrastructure", label: "5. Infrastructure", icon: "fa-server", color: "#795548" },
  { id: "code_generation", label: "6. Code Generation", icon: "fa-code", color: "#9C27B0" },
  { id: "security_review", label: "7. Security Review", icon: "fa-shield", color: "#F44336" },
  { id: "code_review", label: "8. Code Review", icon: "fa-search-plus", color: "#00BCD4" },
  { id: "deployment", label: "9. Deployment Strategy", icon: "fa-rocket", color: "#E91E63" },
  { id: "documentation", label: "10. Documentation", icon: "fa-book", color: "#607D8B" },
  { id: "monitoring", label: "11. Monitoring Setup", icon: "fa-heartbeat", color: "#4CAF50" }
];

export const PROMPT_TEMPLATES = {
  "requirements": `Analyze the following project description and generate a comprehensive requirements document: '{prompt}'

CRITICAL: This phase MUST include DISCOVERED insights, not just parroting the input. Perform STAKEHOLDER DISCOVERY by asking and answering:

**Business Requirements Analysis:**
1. Problem Statement - What specific problem are we solving? Why is it worth solving?
2. Stakeholders - Who are the key users, decision-makers, and affected parties?
3. Success Criteria - How will we measure if this project succeeds? (KPIs, metrics, OKRs)
4. Constraints - Budget, timeline, technology, regulatory, team skill constraints?
5. Assumptions - What are we assuming that could be wrong?
6. Risks - What could go wrong? (technical, market, team)
7. Market Context - Competitive analysis, market size, timing considerations
8. Non-Functional Requirements - Performance targets, scalability, security levels, availability SLA

**Functional Requirements:**
- Core features ranked by priority (must-have vs nice-to-have)
- User workflows and interactions
- Integration points with external systems
- Data requirements and sensitivity levels

**Acceptance Criteria:**
Use SMART criteria (Specific, Measurable, Achievable, Relevant, Time-bound)

Return a structured requirements document that a product owner would review and approve before design begins.`,

  "user_stories": `Generate user stories from these validated requirements: '{prompt}'

{requirements_context}

Given the requirements above, create detailed user stories that fulfill them:

CRITICAL RULES:
1. Each story follows: "As a [user type], I want [functionality] so that [business value]"
2. Include detailed Acceptance Criteria using Given-When-Then format
3. Story Size - Keep each story completable in 1-2 days of work
4. Prioritization - Rank by business value and dependencies
5. Dependencies - Call out what other stories must be done first
6. Estimate - Use story points (1, 2, 3, 5, 8) and explain estimation rationale

**Critical Requirement**: Each user story must include:
- WHO is the user (persona, role, skill level)
- WHAT behavior they need
- WHY it matters to the business (not the system)
- ACCEPTANCE CRITERIA (minimum 3-4 conditions that must pass)
- DEPENDENCIES (what must be built first?)
- BUSINESS VALUE (why prioritize this story?)

Group related stories into EPICS. For example, "User Authentication" epic contains: Login, Register, Password Reset, Profile Management stories.

Return stories organized by epic, with clear prioritization (Now vs Soon vs Later).`,

  "design_docs": `Create a complete System Design Document based on the following context: '{prompt}'

{requirements_context}

{user_stories_context}

Now design a system that fulfills those requirements and user stories:

**1. Functional Design:**
- User Flows - Detailed diagrams/descriptions of how users achieve their goals
- Feature Specifications - Each feature with inputs, outputs, edge cases
- Screen/Component Layout - Wireframes for key pages
- Data Flows - How information moves through the system

**2. Technical Architecture:**
- System Diagram - Show all components and how they communicate
- Architecture Pattern - Is it monolith, microservices, serverless? EXPLAIN WHY based on requirements
- Technology Stack Choices - For each major component:
  * Frontend: [Framework] chosen because [specific reasons tied to requirements]
  * Backend: [Language/Framework] - [trade-off analysis]
  * Database: [SQL vs NoSQL] - [justification based on data model]
  * Infrastructure: [Cloud provider/services] - [business value]

**3. Data Model:**
- Entity Relationship Diagram with field definitions
- Database schema (normalized, with indexes identified)
- Data validation rules and constraints
- Scalability considerations (how does data volume affect design?)

**4. Integration Design:**
- External APIs and integrations
- Authentication/Authorization approach (OAuth, JWT, etc.)
- API endpoints (REST or GraphQL) with descriptions

**5. Scalability & Performance:**
- Expected traffic/throughput from requirements
- Caching strategy
- Database optimization approach
- CDN usage if needed

**6. Security by Design:**
- Data protection approach (encryption at rest/in transit)
- User authentication mechanism
- Authorization model (role-based, attribute-based)
- Audit logging requirements
- Vulnerability mitigation (OWASP Top 10)

Return a design that a tech lead would use to guide development.`,

  "infrastructure": `Create an Infrastructure & DevOps Plan for: '{prompt}'

{design_context}

Based on the design above, plan the ENTIRE deployment ecosystem:

**1. Cloud Architecture:**
- Cloud Provider Choice - AWS, Azure, GCP? Justify based on design requirements
- Service Breakdown - What managed services support the architecture?
- Network Architecture - VPCs, security groups, load balancing
- Disaster Recovery - Multi-region? Failover strategy?

**2. Databases:**
- Database Technology - Match the design choice (SQL/NoSQL, specific product)
- Scaling Strategy - Replication, sharding, read replicas based on expected throughput
- Backup & Recovery - Frequency, retention, recovery time objective (RTO)
- Maintenance Windows - When to do updates, zero-downtime strategy

**3. CI/CD Pipeline:**
- Version Control - Git workflow (GitFlow, trunk-based, feature branches)
- Build Process - Automated builds, testing gates
- Deployment Strategy:
  * Dev Environment - Every commit
  * Staging Environment - Integration testing, UAT
  * Production Environment - Blue-green or canary deployments? Manual approval gates?
- Rollback Strategy - How to quickly revert bad deployments?

**4. Monitoring & Logging:**
- Application Metrics - Response time, error rate, throughput (from design SLAs)
- Infrastructure Metrics - CPU, memory, disk, network
- Logging Strategy - Centralized logs, what events to capture
- Alerting - What incidents trigger notifications to team?
- Error Tracking - How to find and triage bugs in production

**5. Security Infrastructure:**
- Secrets Management - API keys, database passwords stored securely
- SSL/TLS Certificates - HTTPS for all traffic
- DDoS Protection - CloudFlare, AWS WAF, or equivalent
- Access Control - Who can deploy? SSH key management?

**6. Cost Analysis:**
- Estimated monthly costs by service based on design
- Auto-scaling triggers and limits (cost implications)
- Reserved capacity vs on-demand pricing

Return a plan that operations/DevOps can implement immediately.`,

  "code_generation": `GENERATE PRODUCTION-READY HTML WITH COMPREHENSIVE TAILWIND CSS STYLING: '{prompt}'

{design_context}

{user_stories_context}

Generate a COMPLETE, BEAUTIFULLY-DESIGNED application with EVERY ELEMENT STYLED using Tailwind CSS utility classes.

⚠️ **CRITICAL REQUIREMENTS - READ CAREFULLY:**

1. **OUTPUT FORMAT:**
   - Return ONLY raw HTML (<!DOCTYPE> to </html>)
   - NO markdown, NO code blocks, NO explanations
   - Must include <style> tag with Tailwind CSS CDN OR inline styles
   - Minimum 1200+ lines of code
   - Must be immediately usable in a browser

2. **TAILWIND CSS STYLING - MANDATORY:**
   - EVERY element MUST have Tailwind utility classes
   - Use inline Tailwind classes on HTML elements (this is how Tailwind works)
   - Example button: <button class="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300">
   - Example card: <div class="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
   - Example navigation: <nav class="sticky top-0 z-50 bg-white shadow-md">
   - Example heading: <h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
   - NO plain HTML elements without styling
   - NO plain buttons, links, inputs - EVERY element must have classes

3. **COLOR & VISUAL DESIGN:**
   - Use a cohesive, professional color palette (primary brand color + 2-3 complementary colors)
   - Gradients: bg-gradient-to-r from-[color]-600 to-[color]-700 for visual interest
   - Color psychology: blues/purples=trust, greens=growth, oranges=energy, reds=action
   - Shadows: shadow-sm, shadow-md, shadow-lg, shadow-xl for depth
   - Rounded corners: rounded-lg (0.5rem), rounded-xl (0.75rem), rounded-2xl (1rem)
   - Hover states: hover:shadow-xl, hover:scale-105, hover:bg-[color]-700, hover:text-[color]
   - Transitions: transition-all duration-300 for smooth interactions

4. **TYPOGRAPHY WITH TAILWIND:**
   - h1: text-4xl md:text-5xl font-bold text-gray-900 mb-6
   - h2: text-3xl md:text-4xl font-bold text-gray-800 mb-4
   - h3: text-2xl font-semibold text-gray-700 mb-3
   - body text: text-base text-gray-600 leading-relaxed
   - links: text-blue-600 hover:text-blue-700 underline
   - Use font weights: font-light (300), font-normal (400), font-semibold (600), font-bold (700)

5. **LAYOUT & SPACING (use Tailwind spacing scale):**
   - Padding: p-4, p-6, p-8 (16px, 24px, 32px)
   - Margins: m-4, m-6, mb-6, mt-8 (consistent spacing)
   - Gap between grid items: gap-4, gap-6
   - Hero section: min-h-screen or h-96 with bg-gradient
   - Containers: max-w-7xl mx-auto px-4 md:px-8
   - Cards: p-6 rounded-xl bg-white shadow-md
   - Use flexbox: flex, flex-col, items-center, justify-between
   - Use grid: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6

6. **COMPONENT STYLING EXAMPLES (COPY THESE PATTERNS):**

   **Navigation Bar:**
   \`\`\`
   <header class="sticky top-0 z-50 bg-white shadow-md">
     <nav class="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
       <h1 class="text-2xl font-bold text-gray-900">Brand</h1>
       <div class="hidden md:flex gap-8">
         <a href="#" class="text-gray-700 hover:text-blue-600 transition-colors">Link 1</a>
         <a href="#" class="text-gray-700 hover:text-blue-600 transition-colors">Link 2</a>
       </div>
       <button class="md:hidden text-gray-700">Menu</button>
     </nav>
   </header>
   \`\`\`

   **Hero Section:**
   \`\`\`
   <section class="min-h-screen bg-gradient-to-r from-blue-600 to-purple-700 text-white flex items-center">
     <div class="max-w-7xl mx-auto px-6 text-center">
       <h1 class="text-5xl font-bold mb-6">Amazing Title</h1>
       <p class="text-xl text-gray-100 mb-8 max-w-2xl mx-auto">Compelling description</p>
       <button class="px-8 py-4 bg-white text-blue-600 font-bold rounded-lg hover:shadow-xl hover:scale-105 transition-all duration-300">CTA Button</button>
     </div>
   </section>
   \`\`\`

   **Product/Item Card:**
   \`\`\`
   <div class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
     <img src="#" alt="Image" class="w-full h-48 object-cover">
     <div class="p-6">
       <h3 class="text-xl font-bold text-gray-900 mb-2">Title</h3>
       <p class="text-gray-600 mb-4">Description text here</p>
       <button class="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Action</button>
     </div>
   </div>
   \`\`\`

   **Form Input:**
   \`\`\`
   <input type="text" placeholder="Enter text" class="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors">
   \`\`\`

   **Button Styles:**
   - Primary: bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg
   - Secondary: bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg
   - Gradient: bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg
   - Outline: border-2 border-blue-600 text-blue-600 hover:bg-blue-50

7. **RESPONSIVE DESIGN (MOBILE-FIRST):**
   - Mobile default (no prefix)
   - Tablet: md: (768px) - 2 columns
   - Desktop: lg: (1024px) - 3+ columns
   - Examples: grid-cols-1 md:grid-cols-2 lg:grid-cols-3, hidden md:flex, text-lg md:text-xl lg:text-2xl

8. **INTERACTIVE FEATURES (JAVASCRIPT):**
   - Form validation with real-time feedback
   - Tab switching with active states
   - Modal dialogs
   - Dropdown menus
   - Search/filter functionality
   - Smooth scrolling
   - Local storage for preferences
   - Loading spinners and states

9. **ANIMATIONS (use Tailwind transition classes):**
   - transition-all duration-300 for smooth changes
   - hover:scale-105 for subtle zoom
   - hover:shadow-xl for depth on hover
   - opacity-0 to opacity-100 for fades
   - -translate-x-full to translate-x-0 for slides

10. **DO NOT (FORBIDDEN):**
   - ❌ Generate plain HTML without styling
   - ❌ Use <style> tags with custom CSS instead of Tailwind classes
   - ❌ Leave any element unstyled
   - ❌ Use basic buttons like <button>Click</button>
   - ❌ Create boring, plain designs
   - ❌ Output more than 1 file
   - ❌ Include markdown or explanations
   - ❌ Use placeholder images (use data URIs or placeholder services)
   - ❌ Forget responsive design
   - ❌ Forget accessibility (aria-labels, semantic HTML)

**MINIMAL EXAMPLE OF CORRECT STYLING:**
\`\`\`html
<button class="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-2xl hover:scale-110 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed">
  Click Me
</button>
\`\`\`

Every element must follow this level of styling.

**Output:**
Return ONLY raw, production-ready HTML (1200+ lines) with beautiful Tailwind styling.`,


  "security_review": `Perform a COMPREHENSIVE SECURITY REVIEW of the following code:

{code_generation_context}

RESPONSES:

\`\`\`html
{generatedCode}
\`\`\`

Analyze against OWASP Top 10 & CWE Top 25. For EACH vulnerability found:
- **Vulnerability Name** - Exact name from OWASP Top 10
- **Severity** - Critical, High, Medium, Low
- **What's Wrong** - Line numbers, specific issue
- **Attack Scenario** - How could an attacker exploit this?
- **Fix** - Specific code example of corrected version
- **Prevention** - How to prevent in future projects

**Required Checks:**
1. **Injection Attacks** - SQL, Command, Script injection
2. **Authentication** - Session hijacking, weak password policies
3. **Sensitive Data** - Exposure in logs, unencrypted transmission, hardcoded secrets
4. **XML External Entities (XXE)** - If XML parsing used
5. **Broken Access Control** - Authorization bypasses, privilege escalation
6. **Security Misconfiguration** - Default credentials, verbose error messages
7. **Cross-Site Scripting (XSS)** - Stored, Reflected, DOM-based
8. **Insecure Deserialization** - If object serialization used
9. **Known Vulnerabilities** - Check dependencies for CVEs
10. **Logging & Monitoring** - Are security events logged? Can attacks be detected?

**Scoring Criteria:**
- Overall Security Score: 0-100 (how production-ready is this?)
- What must be fixed before production? (Critical items)
- What should be fixed in next sprint? (High items)
- What to monitor after deployment? (Security events to track)

Return a structured security assessment, not scattered comments.`,

  "code_review": `Act as a SENIOR ENGINEERING LEAD reviewing this code for production readiness.

Context from System Design:
{design_context}

Code to Review:
\`\`\`html
{generatedCode}
\`\`\`

**Code Quality Analysis:**
- Structure & Organization - Logical separation of concerns?
- Readability - Can someone unfamiliar understand it?
- Maintainability - Would another engineer easily modify this?
- Naming Conventions - Are variables/functions named clearly?

**Performance Review:**
- Algorithmic Complexity - O(n²) loops? Inefficient queries?
- Memory Leaks - Proper cleanup on component unmount?
- Network Requests - Unnecessary calls? Unoptimized payloads?
- DOM Operations - Batch updates? Avoid layout thrashing?
- Bundle Size - Any unnecessary dependencies?

**Testing Coverage:**
- Unit Tests - Are critical functions tested?
- Integration Tests - Do features work end-to-end?
- Edge Cases - Null checks, empty arrays, boundary conditions?
- Error Paths - What happens on API failures?
- Coverage Report - What % of code is tested?

**Best Practices:**
- DRY (Don't Repeat Yourself) - Copy-paste code found?
- Error Handling - All async operations wrapped in try-catch?
- Logging - Sufficient visibility for debugging in production?
- Documentation - Comments explaining WHY, not just what?

**Production Readiness Checklist:**
- [ ] All edge cases handled
- [ ] No hardcoded secrets/config
- [ ] Error messages are user-friendly
- [ ] Performance targets met
- [ ] Security reviewed
- [ ] Code documented
- [ ] Tests passing
- [ ] Backward compatibility maintained

**Scoring:**
Rate code quality 1-10 in each category. Identify blocking issues (must fix before shipping) vs improvement suggestions (next sprint).

Return actionable feedback with specific line numbers and code examples.`,

  "deployment": `Create a DETAILED DEPLOYMENT PLAN for production deployment of: '{prompt}'

{design_context}

{infrastructure_context}

Based on the design and infrastructure plan above, create EXACT SEQUENCE OF STEPS a DevOps engineer will execute:

**Pre-Deployment Phase:**
- [ ] Infrastructure provisioned and tested
- [ ] Environment variables configured (no hardcoded secrets)
- [ ] SSL certificates valid and installed
- [ ] Load balancers configured
- [ ] Databases backed up
- [ ] Security scan completed (zero critical vulnerabilities)
- [ ] Performance testing passed (meets SLA targets)
- [ ] Stakeholder approval obtained

**Deployment Strategy:**
Choose and justify:
- **Blue-Green**: Run two identical environments, switch traffic
- **Canary**: Deploy to 5% of users, monitor metrics, gradually increase
- **Rolling**: Update servers one at a time (for distributed systems)
- **Big Bang**: All at once (only for small stateless applications)

**Step-by-Step Deployment:**
For EACH step, include:
1. Exact command or action
2. Expected result / success criteria
3. How to verify it worked
4. What to watch for (metrics, errors)
5. Timeout / max duration

Example structure:
\`\`\`
Step 1: Deploy application binary to staging
  Command: \`docker pull myapp:latest && docker run ...\`
  Expected: Container running, health check passing
  Verify: \`curl http://staging/health\` returns 200 OK
  Monitor: Response time < 200ms, error rate < 0.1%
\`\`\`

**Rollback Plan:**
For EACH rollback scenario, include:
- What triggers a rollback? (e.g., "Error rate > 5%")
- Exact rollback steps
- How to notify users
- Time to rollback (goal: < 5 minutes)

**Post-Deployment:**
- [ ] Automated smoke tests pass
- [ ] Verify critical user workflows
- [ ] Check all integrations working
- [ ] Monitor metrics for 1 hour
- [ ] Gradual traffic increase if canary
- [ ] Communication to stakeholders

**Monitoring During Deployment:**
Watch these metrics:
- Response time (API latency)
- Error rate
- CPU/Memory usage
- Database connection pool
- API rate limits
- User session abandonment rate

**Estimated Deployment Duration:** [X minutes]
**Estimated Rollback Duration:** [Y minutes]

Return a step-by-step choreography, not a philosophy document.`,

  "documentation": `Create comprehensive DEVELOPER & USER DOCUMENTATION for: '{prompt}'

{design_context}

{code_generation_context}

{user_stories_context}

Based on the design, code, and user stories above:

**Part 1: Developer Documentation (For engineers extending/maintaining this code)**
- Architecture Overview - 1-page summary of codebase structure
- Setup Guide - How a new dev gets the code running locally in 5 minutes
- API Reference - Every public endpoint, parameters, responses, examples
- Database Schema - Tables, relationships, indexes
- Development Workflow - How to add new features, testing requirements
- Common Tasks - Code snippets for: authentication, database queries, error handling
- Troubleshooting - Known issues, solutions, debug techniques

**Part 2: User Documentation (For end-users of the application)**
- Getting Started - Step-by-step first-time setup
- Feature Walkthroughs - Each major feature with screenshots and examples
- FAQ - Common questions and answers
- Troubleshooting - Common problems and solutions
- Keyboard Shortcuts - If applicable
- Accessibility Guide - For users with disabilities

**Part 3: Operational Documentation (For DevOps/SRE managing deployment)**
- System Diagram - Components and dependencies
- Backup & Restore Procedures - Exact steps to backup and recover
- Scaling Guide - How to add more capacity when needed
- Troubleshooting Scripts - Commands to debug issues
- Runbooks - Step-by-step procedures for common incidents
- SLA Targets - Response time, availability, error rate goals

**Part 4: Architecture Decisions Record (ADR)**
For each major decision, document:
- What decision was made?
- Why was it the best choice? (alternatives considered)
- What are the consequences (good and bad)?
- When should we revisit this decision?

Return documentation that TEAMS can actually use, not shelf-ware.`,

  "monitoring": `Create a MONITORING & ALERTING PLAN for: '{prompt}'

{design_context}

{infrastructure_context}

Based on the design and infrastructure above, define what metrics to track, alert thresholds, and incident response procedures.

**Application Metrics (What to track):**
- Request Rate - Requests per second (baseline and spike detection)
- Response Time - P50, P95, P99 latency (goal: < X ms)
- Error Rate - % of requests returning 5xx errors (alert if > 1%)
- User Sessions - Active users, new signups, churn rate
- Business Metrics - Feature usage, conversion funnels, revenue

**Infrastructure Metrics:**
- CPU Usage - Per instance and aggregate (alert if > 80%)
- Memory Usage - Available memory, OOM kill events
- Disk Space - Free space, growth trends (alert if < 20% free)
- Network I/O - Bandwidth usage, packet loss
- Database Performance - Query latency, connection pool usage, slow queries

**Logging Strategy:**
- What to log - User actions, API calls, errors, security events
- Log Level - DEBUG in dev, INFO in production
- Retention - Keep for X days (compliance requirement)
- Searching - Can you query logs in seconds? (Elasticsearch, CloudWatch, etc.)
- Sensitive Data - Never log passwords, PII, credit cards

**Alerting Rules** (Exact conditions):
| Metric | Threshold | Severity | Action |
|--------|-----------|----------|--------|
| Error Rate | > 5% for 5 min | CRITICAL | PagerDuty alert, auto-rollback |
| Response Time P95 | > X ms for 10 min | HIGH | Slack notification, on-call reviews |
| Disk Free | < 10% | MEDIUM | Alert ops team, schedule cleanup |
| Memory | > 90% | HIGH | Email alert, consider scaling |

**Incident Response:**
- **Detection** - Which metric triggers investigation?
- **Diagnosis** - What logs/metrics to check?
- **Mitigation** - Quick temporary fix while investigating root cause
- **Resolution** - Root cause fix
- **Communication** - Notify users? Post-incident review?

**Dashboard Setup:**
- Main dashboard - High-level system health (3-5 key metrics)
- Detailed dashboard - All metrics, troubleshooting view
- Alert dashboard - Recent incidents, open alerts, SLA violations

**SLA Targets** (Promised to customers):
- Availability: 99.9% uptime (43 minutes downtime/month)
- Response Time: P95 < X ms
- Error Rate: < 0.1%
- Support Response Time: < 1 hour

Return a comprehensive monitoring plan, not a tool list.`,
};

/**
 * DIAGRAM_PROMPTS - Context-aware diagram generation templates
 * Each diagram type receives context from previous phases for consistency
 */
export const DIAGRAM_PROMPTS = {
  "mindmap_requirements": `You are a visual thinking expert. Create a MIND MAP for Requirements Discovery phase.

Original Project: '{prompt}'

Key Requirements Context:
{requirements_summary}

Generate a structured mind map with:
**Root**: "Requirements & Goals"

**Main Branches**:
1. Goals & Objectives
2. Constraints & Considerations
3. Stakeholders & Roles
4. Risks & Opportunities

Format as JSON: {"nodes": [...], "edges": [...]}`,

  "mindmap_user_stories": `Create a MIND MAP for User Stories phase.

Project: '{prompt}'

Requirements: {requirements_summary}
User Stories: {user_stories_summary}

Generate mind map with branches:
1. User Personas
2. Core User Journeys
3. User Stories by Epic
4. Acceptance Criteria

Format as JSON with nodes and edges.`,

  "mindmap_design": `Create a DESIGN DECISION MIND MAP.

Project: '{prompt}'

Design: {design_summary}
Requirements: {requirements_summary}

Generate mind map covering:
1. Architecture Pattern
2. Technology Stack
3. System Components
4. Design Considerations

Format as JSON.`,

  "architecture_system": `Design a SYSTEM ARCHITECTURE DIAGRAM aligned with design phase.

Project: '{prompt}'
Design Context: {design_context}
Requirements: {requirements_summary}

Show:
- Frontend Layer
- API/Service Layer
- Data Layer
- External Integrations
- Data flows and connections

Use Mermaid or ASCII art.`,

  "architecture_infrastructure": `Design an INFRASTRUCTURE ARCHITECTURE DIAGRAM.

Project: '{prompt}'
Infrastructure: {infrastructure_context}
Design: {design_context}

Show:
- Cloud Regions
- Compute Resources
- Data Storage
- Networking
- Monitoring & Logging
- Redundancy & Failover paths

Use Mermaid or ASCII art.`,

  "wireframe_user_stories": `Create UI WIREFRAMES based on user stories.

Project: '{prompt}'
User Stories: {user_stories_summary}
Design: {design_context}
Personas: {user_personas}

Design wireframes for:
1. Landing/Home Screen
2. Primary User Flow Screen
3. Details/Secondary Screen
4. Settings Screen (if applicable)

Show layout, components, inputs, navigation.`,

  "flowchart_workflow": `Create a WORKFLOW FLOWCHART.

Project: '{prompt}'
Workflow: {workflow_context}
Code: {code_architecture}

Show:
- Start point
- Decision points
- Process steps
- End points
- Error handling

Use Mermaid flowchart syntax.`
};