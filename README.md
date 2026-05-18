# ProtoFlow AI

ProtoFlow AI is an AI-assisted SDLC workflow application that helps a user move from a plain project idea to structured requirements, user stories, system design, infrastructure planning, generated code, reviews, deployment guidance, documentation, and monitoring. It is built as a React + Vite application with a Node/Express backend and a MySQL persistence layer for project history and step-by-step content storage.

This README is intentionally detailed so it can serve as a foundation for a college project report. It documents the problem the project solves, the full workflow, the application architecture, the major modules, the data flow, the deployment model, and the current limitations and future scope.

## Table of Contents

1. Overview
2. Abstract
3. Problem Statement
4. Objectives
5. Scope of the Project
6. Key Features
7. SDLC Workflow
8. System Architecture
9. Frontend Architecture
10. Backend Architecture
11. Data Flow and State Management
12. AI Integration
13. Visualization and Design Tools
14. Wireframe Designer
15. Presentation Mode
16. Persistence and Project Storage
17. Database Design
18. Technology Stack
19. Repository Structure
20. Installation and Local Setup
21. Environment Variables
22. Available Scripts
23. Deployment on Render
24. Testing and Validation
25. Security and Quality Notes
26. Limitations
27. Future Enhancements
28. Suggested College Report Expansion
29. License

## Overview

ProtoFlow AI is designed to reduce the time needed to transform a software idea into an organized development plan and a working prototype. Instead of writing separate requirement documents, design documents, infrastructure notes, code drafts, and test plans manually, the user enters a project description and the application guides them through a structured workflow.

The application combines:

- AI-generated content for each SDLC phase
- Interactive visualizations for architecture, mind maps, and wireframes
- A code generation step with live preview
- Session persistence so work is not lost during refreshes
- Project history storage through a backend and database
- Presentation mode for review and demonstration

The project is especially useful for academic demonstrations because it shows the full journey of software development in one place.

## Abstract

Software projects often fail early because project ideas are not converted into clear requirements, design decisions, and implementation plans. ProtoFlow AI addresses this problem by creating a guided, AI-supported SDLC experience. The system asks the user for a project description, then builds the project through eleven distinct stages, each stage producing structured output that supports the next one.

The application is not only a documentation tool. It is a practical development assistant that can generate requirements, user stories, system design, infrastructure plans, prototype code, review notes, deployment plans, documentation, and monitoring guidance. It also includes a wireframe designer and presentation mode so the same project can be shown visually during reviews or classroom demonstrations.

## Problem Statement

Many student and beginner software projects start with a vague idea such as "build an e-commerce site" or "create a task manager." The idea usually lacks clear requirements, architectural decisions, implementation planning, and review structure. As a result, the development process becomes fragmented and repetitive.

ProtoFlow AI solves this by:

- Turning a project idea into structured SDLC artifacts
- Making each phase aware of the previous phase
- Generating an implementation-ready HTML prototype
- Providing visual design tools to support non-textual planning
- Retaining content so the user can revisit and refine it later

## Objectives

The main objectives of this project are:

- To assist users in moving from an idea to a structured SDLC plan
- To reduce manual effort in writing requirements and design documents
- To generate prototype code that can be viewed immediately in the browser
- To support visual thinking through diagrams and wireframes
- To preserve progress across refreshes and sessions
- To provide a complete academic demonstration of modern AI-assisted software development

## Scope of the Project

The current scope of the application includes:

- Project setup and prompt capture
- AI-generated requirements discovery
- AI-generated user stories
- System design documentation
- Infrastructure and DevOps planning
- Code generation with live preview
- Security review
- Code review
- Deployment strategy
- Documentation generation
- Monitoring and observability planning
- Diagram showcase with architecture and mind map tools
- A wireframe designer for UI planning
- Presentation mode for review and demo
- Database-backed project persistence

The application is not a full production IDE or a full code repository generator. It is a guided SDLC assistant and prototype builder.

## Key Features

### 1. AI-Assisted SDLC Workflow

The application uses a step-by-step workflow so each stage of the software lifecycle can be created in a consistent order.

### 2. Code Generation with Live Preview

The code generation step creates browser-ready HTML and lets the user preview the output in real time.

### 3. Interactive Visual Tools

The app includes architecture diagrams, mind map support, and a wireframe designer.

### 4. Persistence and Recovery

Project content is stored in session storage and can also be saved to a backend database.

### 5. Presentation Mode

The app includes a presentation layer that helps explain the project visually and structurally.

### 6. Review and Feedback

Users can approve or revise generated content and regenerate steps with feedback.

### 7. Responsive UI

The interface is built with Tailwind CSS and is designed to work across desktop and smaller screens.

## SDLC Workflow

The workflow is defined in `src/utils/constants.js` and currently contains eleven steps:

1. Project Setup
2. Requirements Discovery
3. User Stories
4. System Design
5. Infrastructure
6. Code Generation
7. Security Review
8. Code Review
9. Deployment Strategy
10. Documentation
11. Monitoring Setup

Each step may use AI-generated content or derived context from earlier steps. The application intentionally builds on prior outputs so the later stages are more specific and more useful.

### Workflow Behavior

- The project prompt is captured in the setup step.
- Requirements are generated from the prompt.
- User stories are generated from requirements.
- Design documents use the prompt, requirements, and stories.
- Infrastructure plans use the design context.
- Code generation uses the design and user story context.
- Security and code review steps analyze the generated code.
- Deployment, documentation, and monitoring are derived from the full project context.

## System Architecture

ProtoFlow AI uses a practical full-stack architecture:

- React frontend for the main experience
- Vite for fast local development and production builds
- Tailwind CSS for styling
- Groq AI API for content generation
- Express backend for authentication and project storage
- MySQL database for project and step persistence
- Session storage for lightweight browser-side recovery

### High-Level Architecture Flow

```text
User idea
  -> Project setup
  -> Requirements generation
  -> User stories
  -> System design
  -> Infrastructure plan
  -> Code generation
  -> Security review
  -> Code review
  -> Deployment notes
  -> Documentation
  -> Monitoring
```

The application is state-driven. Each generated artifact becomes context for the next phase.

## Frontend Architecture

The frontend is written in React and organized around reusable components. `src/App.jsx` is the central orchestrator. It manages:

- The current workflow step
- The project prompt
- The API key state
- Approved steps
- Feedback state
- Generated content for each step
- Diagram showcase visibility
- Chatbot visibility
- Sidebar collapse state

### Main Frontend Areas

- `Sidebar` for workflow navigation and progress
- `ApiInput` for initial setup
- `SdlcStep` and `EnhancedSdlcStep` for step rendering
- `CodeGenerationStep` for code editing and live preview
- `DiagramShowcase` for interactive diagrams and wireframes
- `ChatbotAssistant` for contextual questions and help
- `PresentationMode` and related presentation components for guided storytelling
- `Completion` for final summary and closeout

## Backend Architecture

The backend is implemented in `server.js` using Express and MySQL. It supports authentication and project storage.

### Main Backend Responsibilities

- User signup and login
- JWT-based authorization
- Project creation and listing
- Step-by-step content storage
- Approved state tracking
- Retrieval of existing projects and their generated content

### Backend Data Model Summary

The server initializes or uses a MySQL database with these main entities:

- `users` - account information
- `projects` - project-level metadata and the current step
- `project_steps` - generated content for each workflow step

This design allows the application to resume a project later and preserve the content created during the workflow.

## Data Flow and State Management

The application uses both browser-side and server-side persistence.

### Browser-Side State

`src/utils/sessionStorage.js` stores:

- Generated content
- Approved states
- Feedback states
- Project prompt
- API key
- Current step

This ensures that reloading the page does not erase the user’s progress.

### Server-Side State

The backend stores the same project information in MySQL so a project can be resumed across sessions when a project history feature is used.

### Content Generation Flow

1. The user enters a project description.
2. The app sends a prompt to the AI generation layer.
3. The returned content is stored in React state and session storage.
4. The next step reads the stored content as context.
5. The generated output becomes part of the project history.

## AI Integration

The application currently uses Groq for AI text generation. The model configured in `src/utils/api.js` is `llama-3.3-70b-versatile`.

### Generation Functions

- `generateWithGroq()` for structured SDLC generation
- `generateWithGemini()` kept as a backward-compatible alias
- `generateChatResponse()` for the assistant chatbot

### Prompt Strategy

The project uses prompt templates in `src/utils/constants.js` and enriches them with context from previous phases. This makes the output more relevant than a single isolated prompt.

### Why Context Matters

If the requirements mention authentication, the design step can reflect authentication. If the code generation step knows the design and user stories, the generated output becomes more aligned with the intended product.

## Visualization and Design Tools

ProtoFlow AI is not only text-based. It also includes visual tools to help users think through system structure.

### Architecture Diagram

The architecture visualization is context-aware and can adjust to project content. It detects technologies and adapts the component layout accordingly.

### Mind Map

The mind map tool helps users think about project scope, features, and dependencies in a more exploratory way.

### Diagram Showcase

`DiagramShowcase` acts as a wrapper that lets the user switch between diagram demos. The project currently includes:

- Wireframe designer
- Architecture diagram
- Mind map

## Wireframe Designer

The wireframe designer is one of the most important visual modules in the app. It supports UI planning for different device sizes.

### What It Does

- Lets the user create box, circle, text, image, and navigation elements
- Supports selection and dragging
- Supports duplication and deletion
- Allows basic text editing
- Offers mobile, tablet, and desktop presets
- Can load generated screens from project context
- Can export the current design as JSON

### Why It Matters

The wireframe designer helps bridge the gap between requirements and implementation. It gives the user a visual structure before code is generated.

### Current Relationship to Code Generation

The wireframe data is currently used as a planning artifact and can seed generated screens in the UI. It is not yet the direct input for the code generation step, but it is designed to support that future integration.

## Presentation Mode

Presentation mode is built for showcasing the project in a clean, guided sequence. It turns generated SDLC content into a structured presentation.

### Presentation Mode Goals

- Summarize the project clearly
- Show the workflow in a demo-friendly format
- Present live content instead of static slides
- Make the project easier to explain to teachers, reviewers, and classmates

### Presentation Support Components

- `PresentationMode`
- `PresentationStep`
- `PresentationControls`
- `InteractiveDemo`

## Persistence and Project Storage

The app uses two layers of persistence.

### 1. Session Storage

Session storage keeps the UI state alive when the browser refreshes.

### 2. Database Storage

The backend stores project history, user accounts, and step content so data can be revisited later.

### Benefits

- Prevents accidental data loss
- Allows project resumption
- Supports project history
- Helps with class presentations and iterative refinement

## Database Design

The database design is intentionally simple and practical.

### Users Table

Stores user authentication information such as email, password hash, and username.

### Projects Table

Stores the project title, description, API key placeholder, generated code, and current step.

### Project Steps Table

Stores the generated content for each workflow step, approval state, and feedback.

### Why This Design Works

This structure makes it easy to keep track of what was generated for each phase and which phases were approved.

## Technology Stack

### Frontend

- React 19.1.1
- Vite 7.1.2
- Tailwind CSS 3.3.6
- Monaco Editor
- Lucide React
- Marked
- Mermaid
- D3.js
- React Flow / XYFlow ecosystem

### Backend

- Node.js
- Express
- MySQL2
- JWT
- bcryptjs
- CORS
- dotenv

### AI and Content Generation

- Groq chat completions API
- `llama-3.3-70b-versatile` model

## Repository Structure

```text
protoflow-ai/
├── public/
├── src/
│   ├── components/
│   ├── utils/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── server.js
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
└── README.md
```

### Important Component Groups

- `components/views` for specialized visual views
- `components/visualizations` for the canvas-based tools
- `utils` for AI, persistence, and prompt builders

## Installation and Local Setup

### Prerequisites

- Node.js 18 or higher
- npm
- A valid Groq API key for AI generation
- MySQL if you want to use the backend project storage

### Steps

1. Install dependencies:

```bash
npm install
```

2. Start the frontend development server:

```bash
npm run dev
```

3. If you want backend storage and authentication, start the server as well:

```bash
npm run server
```

4. Open the app in the browser using the URL shown by Vite.

### Combined Development Mode

If you want both frontend and backend at the same time, use:

```bash
npm run dev:all
```

## Environment Variables

Create a `.env` file for backend configuration.

```env
PORT=3002
JWT_SECRET=change-this-before-production
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=protoflow_ai
```

For any frontend-specific runtime configuration, use Vite environment variables if needed.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite frontend dev server |
| `npm run server` | Start the Express backend |
| `npm run dev:all` | Start frontend and backend together |
| `npm run build` | Build the frontend for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Deployment on Render

Render can host the project in two common ways, depending on whether you want only the React frontend or the full stack.

### Option 1: Static Site for the Frontend

Use this if you only want to host the Vite-built React app.

Suggested settings:

- Build command: `npm install && npm run build`
- Publish directory: `dist`

### Option 2: Web Service for the Backend

Use this if you want to host the Express backend as well.

Suggested settings:

- Build command: `npm install`
- Start command: `node server.js`

### Recommended Deployment Notes

- Add environment variables in the Render dashboard
- Use a managed MySQL database or a compatible external MySQL service
- Make sure the frontend points to the correct backend URL
- Verify the build locally before deploying

### Production Checklist

- Run `npm run build` successfully
- Confirm the backend starts without missing environment variables
- Test authentication routes
- Verify that generated project content persists
- Validate the wireframe and code generation experience in the deployed environment

## Testing and Validation

The project currently supports manual validation through:

- Browser interaction
- Live preview in the code generation step
- Build verification with `npm run build`
- Local runtime testing of workflow navigation

### What Should Be Checked

- Navigation between workflow steps
- Session recovery after refresh
- Generation of requirements and stories
- Code generation and live preview
- Diagram and wireframe rendering
- Project persistence to the backend when enabled

## Security and Quality Notes

### Security Considerations

- API keys should not be exposed in production logs
- JWT secrets should be changed before deployment
- Passwords are hashed using bcryptjs
- Database access should be restricted to trusted services

### Quality Considerations

- Generated content is user-guided and should still be reviewed
- The code generation step produces prototype HTML, not a complete enterprise codebase
- The wireframe editor is functional but intentionally lightweight

## Limitations

The current version has some practical limitations:

- Wireframes are not yet directly converted into generated application code
- AI-generated content still requires human review and correction
- The application is optimized for structured demonstrations and project planning, not for large-scale software delivery by itself
- The backend relies on a MySQL environment if project history features are used

## Future Enhancements

The project can be extended in several useful ways:

- Direct wireframe-to-code generation
- More advanced drag, resize, and alignment tools in the wireframe designer
- Export to PDF or DOCX for formal reports
- Additional code-generation targets such as React, Vue, or Next.js
- More detailed architecture templates
- Improved multi-user collaboration
- Cloud file storage for generated artifacts
- Version history and comparison between revisions
- AI model selection support
- Better presentation export for teachers and reviewers

## Suggested College Report Expansion

If you need to turn this project into a long college report, use the following chapter structure as a base:

1. Introduction
2. Problem Statement
3. Objectives
4. Scope
5. Literature Review
6. System Requirements
7. System Analysis
8. System Design
9. Database Design
10. UI Design
11. SDLC Workflow Explanation
12. AI Integration Details
13. Module Descriptions
14. Implementation Details
15. Testing Strategy
16. Deployment Plan
17. Security Analysis
18. Results and Discussion
19. Limitations
20. Future Scope
21. Conclusion

You can also expand the report with:

- Screenshots of each workflow step
- Sample AI-generated outputs
- Architecture and wireframe diagrams
- Database schema diagrams
- Test cases and execution results
- Deployment screenshots

## Conclusion

ProtoFlow AI demonstrates how artificial intelligence can support the software development lifecycle from planning to deployment. It combines structured text generation, visual design tools, session persistence, and a simple backend for project history. For a college project, it is especially strong because it shows both practical implementation and a clear software engineering process.

The project is a good example of how modern frontend frameworks, AI APIs, and persistence layers can work together to produce a useful developer assistant.

## License

This project is intended for educational and demonstration purposes. Use the repository license file for the formal license terms.
