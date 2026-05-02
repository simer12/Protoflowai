import React, { useState, useEffect, useRef } from 'react';
import { marked } from 'marked';
import './App.css';

// Components - using centralized index for cleaner imports
import {
  Sidebar,
  ApiInput,
  SdlcStep,
  EnhancedSdlcStep,
  CodeGenerationStep,
  Completion,
  Toast,
  ChatbotAssistant,
  ChatbotToggle,
  PresentationMode,
  DiagramShowcase,
  ErrorBoundary,
} from './components';

// Utils
import { WORKFLOW_STEPS, PROMPT_TEMPLATES } from './utils/constants';
import { generateWithGemini, generateChatResponse, getDownloadFilename, downloadFile } from './utils/api';
import { sessionStorage } from './utils/sessionStorage';
import { buildEnrichedPrompt } from './utils/phaseContextBuilder';
import { getAffectedPhasesFromFeedback } from './utils/phaseConfig';
import { projectService } from './utils/projectService';

// IMPORTANT: State Persistence Pattern
// Whenever state is updated, ALWAYS call the corresponding sessionStorage method
// This ensures React state and sessionStorage stay in sync
// Example: setApiKey(...) + sessionStorage.saveApiKey(...)
// ❌ NEVER directly access window.sessionStorage - use the abstraction only

function App({ currentProjectId, onProjectsRefresh }) {
  const [apiKey, setApiKey] = useState(() => sessionStorage.getApiKey());
  const [projectPrompt, setProjectPrompt] = useState(() => sessionStorage.getProjectPrompt());
  const [currentStep, setCurrentStep] = useState(() => sessionStorage.getCurrentStep());
  const [approved, setApproved] = useState(() => sessionStorage.getApprovedStates());
  const [feedback, setFeedback] = useState(() => sessionStorage.getFeedbackStates());
  const [generatedContent, setGeneratedContent] = useState(() => sessionStorage.getGeneratedContent());
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [projectId, setProjectId] = useState(currentProjectId || null);
  
  // Chatbot state
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Presentation mode state
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [presentationStep, setPresentationStep] = useState(1);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Diagram showcase state
  const [showDiagramShowcase, setShowDiagramShowcase] = useState(false);
  const [isWorkflowSidebarCollapsed, setIsWorkflowSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('protoflow_workflow_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  // Track what's being generated to avoid infinite loops
  const generationInProgressRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('protoflow_workflow_sidebar_collapsed', String(isWorkflowSidebarCollapsed));
    } catch {
      // Ignore storage errors.
    }
  }, [isWorkflowSidebarCollapsed]);

  useEffect(() => {
    const generateContent = async () => {
      const stepId = currentStep;
      if (stepId === 'api_input' || stepId === 'completion' || isLoading) return;

      // Check if content already exists in session storage or current state
      const hasStoredContent = sessionStorage.hasContentForStep(stepId);
      const hasCurrentContent = generatedContent[stepId] && generatedContent[stepId].trim().length > 0;
      
      // Special cases for review steps that depend on previous content
      const isCodeReviewWithCode = stepId === 'code_review' && 
                                   generatedContent['code_generation'] && 
                                   (!hasStoredContent && !hasCurrentContent);
      
      const isSecurityReviewWithCode = stepId === 'security_review' && 
                                       generatedContent['code_generation'] && 
                                       (!hasStoredContent && !hasCurrentContent);
      
      // Only generate if we don't have content and no feedback is pending, or if it's a review with code
      const shouldGenerate = (!hasStoredContent && !hasCurrentContent) || feedback[stepId] || 
                             isCodeReviewWithCode || isSecurityReviewWithCode;
      if (!shouldGenerate || generationInProgressRef.current === stepId) return;

      // Mark that we're generating this step
      generationInProgressRef.current = stepId;
      setIsLoading(true);
      
      try {
        const promptTemplate = PROMPT_TEMPLATES[stepId];
        let content = '';
        
        if (promptTemplate) {
          // Build enriched prompt with context from previous phases
          let basePrompt = promptTemplate.replace('{prompt}', projectPrompt);
          let prompt = buildEnrichedPrompt(stepId, basePrompt, generatedContent);
          
          // Special handling for code review/security review - inject the actual generated code
          if ((stepId === 'code_review' || stepId === 'security_review') && generatedContent['code_generation']) {
            prompt = prompt.replace('{generatedCode}', generatedContent['code_generation']);
          }
          
          if (feedback[stepId]) {
            prompt += `\n\nPlease incorporate this feedback: ${feedback[stepId]}`;
            setFeedback(prev => {
              const newFeedback = { ...prev, [stepId]: null };
              sessionStorage.saveFeedbackStates(newFeedback);
              return newFeedback;
            });
          }
          content = await generateWithGemini(prompt, WORKFLOW_STEPS.find(s => s.id === stepId).label, apiKey);
        } else if ((stepId === 'code_review' || stepId === 'security_review') && !generatedContent['code_generation']) {
          // If no code has been generated yet, show a message
          const reviewType = stepId === 'code_review' ? 'Code Review' : 'Security Review';
          content = `⚠️ **${reviewType} Not Available**\n\nPlease complete the Code Generation step first. The ${reviewType.toLowerCase()} will automatically analyze the generated code once it's available.`;
        }
        
        // Save to both local state and session storage
        setGeneratedContent(prev => {
          const newContent = { ...prev, [stepId]: content };
          sessionStorage.saveGeneratedContent(stepId, content);
          
          // Also save to database if we have a project ID
          if (projectId) {
            projectService.saveProjectStep(projectId, stepId, content, false).catch(err => {
              console.error('Failed to save project step to database:', err);
            });
          }
          
          return newContent;
        });
      } finally {
        // Clear generation flag
        generationInProgressRef.current = null;
        setIsLoading(false);
      }
    };

    generateContent();
  }, [currentStep, projectPrompt, feedback, apiKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load project data when a project is selected from history
  useEffect(() => {
    const loadProject = async () => {
      if (!currentProjectId) {
        // Reset to new project state
        setProjectId(null);
        setProjectPrompt('');
        setApiKey('');
        setCurrentStep('api_input');
        setGeneratedContent({});
        setApproved({});
        setFeedback({});
        
        // Clear session storage
        sessionStorage.saveProjectPrompt('');
        sessionStorage.saveCurrentStep('api_input');
        sessionStorage.saveGeneratedContent({});
        sessionStorage.saveApprovedStates({});
        sessionStorage.saveFeedbackStates({});
        sessionStorage.saveApiKey('');
        
        return;
      }
      
      try {
        setIsLoading(true);
        const project = await projectService.getProject(currentProjectId);
        
        // Restore project data
        setProjectId(currentProjectId);
        if (project.title) {
          // Extract project prompt from title or use description
          const projectText = project.description || `Project: ${project.title}`;
          setProjectPrompt(projectText);
          sessionStorage.saveProjectPrompt(projectText);
        }
        
        // Restore generated content from steps
        const restoredContent = {};
        const restoredApproved = {};
        if (project.steps && Array.isArray(project.steps)) {
          project.steps.forEach(step => {
            restoredContent[step.step_id] = step.content;
            restoredApproved[step.step_id] = step.approved || false;
          });
        }
        setGeneratedContent(restoredContent);
        sessionStorage.saveGeneratedContent(restoredContent);
        
        // Determine the step to navigate to - find first step with content
        let stepToShow = 'api_input';
        if (Object.keys(restoredContent).length > 0) {
          // Find first non-null step content
          for (const step of WORKFLOW_STEPS) {
            if (restoredContent[step.id] && restoredContent[step.id].trim().length > 0) {
              stepToShow = step.id;
              break;
            }
          }
        }
        
        setCurrentStep(stepToShow);
        sessionStorage.saveCurrentStep(stepToShow);
        
        // Restore approved states from steps
        setApproved(restoredApproved);
        sessionStorage.saveApprovedStates(restoredApproved);
        
        setToast({ message: 'Project loaded successfully', type: 'success' });
      } catch (error) {
        console.error('Failed to load project:', error);
        setToast({ message: 'Failed to load project', type: 'error' });
      } finally {
        setIsLoading(false);
      }
    };

    loadProject();
  }, [currentProjectId]);

  const handleStartWorkflow = async (key, prompt) => {
    setApiKey(key);
    setProjectPrompt(prompt);
    setCurrentStep('requirements');
    
    // Save to session storage
    sessionStorage.saveApiKey(key);
    sessionStorage.saveProjectPrompt(prompt);
    sessionStorage.saveCurrentStep('requirements');

    // Create project in database if this is a new project
    if (!projectId) {
      try {
        const result = await projectService.createProject(
          prompt.split('\n')[0].substring(0, 100) || 'Untitled Project',
          prompt
        );
        setProjectId(result.projectId);
        // Trigger refresh of projects list in sidebar
        if (onProjectsRefresh) onProjectsRefresh();
      } catch (error) {
        console.error('Failed to create project:', error);
        setToast({ message: 'Failed to save project to database', type: 'error' });
      }
    }
  };

  const handleApprove = (stepId) => {
    const newApproved = { ...approved, [stepId]: true };
    setApproved(newApproved);
    sessionStorage.saveApprovedStates(newApproved);
    
    // Save approval to database if we have a project ID and content for this step
    if (projectId && generatedContent[stepId]) {
      projectService.saveProjectStep(projectId, stepId, generatedContent[stepId], true).catch(err => {
        console.error('Failed to save project step approval to database:', err);
      });
    }
    
    const currentIndex = WORKFLOW_STEPS.findIndex(s => s.id === stepId);
    let nextStep;
    if (currentIndex < WORKFLOW_STEPS.length - 1) {
      nextStep = WORKFLOW_STEPS[currentIndex + 1].id;
    } else {
      nextStep = 'completion';
    }
    
    setCurrentStep(nextStep);
    sessionStorage.saveCurrentStep(nextStep);
  };

  const handleSubmitFeedback = (stepId, feedbackText) => {
    // Provide immediate feedback to user
    showMessage('📝 Feedback received. Regenerating this phase and affected downstream phases...', 'info');
    
    const newFeedback = { ...feedback, [stepId]: feedbackText };
    const newApproved = { ...approved, [stepId]: false };
    
    // Get all phases affected by this feedback (smart cascade)
    const affectedPhases = getAffectedPhasesFromFeedback(stepId);
    
    // Clear content for this phase and directly affected phases only
    const newGeneratedContent = { ...generatedContent };
    for (const phase of affectedPhases) {
      newGeneratedContent[phase] = null;
      newApproved[phase] = false;
    }
    
    setFeedback(newFeedback);
    setApproved(newApproved);
    setGeneratedContent(newGeneratedContent);
    
    // Save to session storage using the abstraction
    sessionStorage.saveFeedbackStates(newFeedback);
    sessionStorage.saveApprovedStates(newApproved);
    
    // Clear content for affected phases
    for (const phase of affectedPhases) {
      sessionStorage.saveGeneratedContent(phase, null);
    }
    
    // Automatically move to the feedback phase for regeneration
    setCurrentStep(stepId);
    sessionStorage.saveCurrentStep(stepId);
  };

  const handleNewProject = () => {
    setProjectPrompt('');
    setCurrentStep('api_input');
    setApproved({});
    setFeedback({});
    setGeneratedContent({});
    
    // Clear all session storage data
    sessionStorage.clearAll();
  };

  const handleNavigateToStep = (stepId) => {
    // Allow navigation to any step that has content or is the starting step
    if (stepId === 'api_input' || generatedContent[stepId] || approved[stepId]) {
      setCurrentStep(stepId);
      sessionStorage.saveCurrentStep(stepId);
      
      // Show success message when navigating to a step with content
      if (stepId !== 'api_input' && generatedContent[stepId]) {
        const stepInfo = WORKFLOW_STEPS.find(s => s.id === stepId);
        showMessage(`Navigated to ${stepInfo?.label || stepId}`, 'success');
      }
    }
  };

  const showMessage = (message, type = 'error') => {
    setToast({ message, type });
  };

  const closeToast = () => {
    setToast(null);
  };

  const handleDownloadStep = (stepId) => {
    const content = generatedContent[stepId];
    const isCode = stepId === 'code_generation';
    const mimeType = isCode ? 'text/html' : 'text/markdown';
    const fileExtension = isCode ? '.html' : '.md';
    downloadFile(content, mimeType, `${getDownloadFilename(stepId, projectPrompt)}${fileExtension}`);
  };

  const handleDownloadWorkflow = (isFinal = false) => {
    const workflowData = {
      project: projectPrompt,
      download_date: new Date().toISOString(),
      steps: {}
    };
    WORKFLOW_STEPS.forEach(step => {
      if (generatedContent[step.id]) {
        workflowData.steps[step.id] = {
          label: step.label,
          content: generatedContent[step.id],
          is_approved: approved[step.id] || false
        };
      }
    });
    const content = JSON.stringify(workflowData, null, 2);
    downloadFile(content, 'application/json', `${getDownloadFilename(isFinal ? 'final_workflow' : 'full_workflow', projectPrompt)}.json`);
  };

  // Presentation mode handlers
  const handleEnterPresentationMode = () => {
    setIsPresentationMode(true);
    setPresentationStep(1);
    setIsDemoMode(false);
    showMessage('Entered presentation mode', 'success');
  };

  const handleExitPresentationMode = () => {
    setIsPresentationMode(false);
    setIsDemoMode(false);
    showMessage('Exited presentation mode', 'success');
  };

  const handlePresentationStepChange = (stepNumber) => {
    setPresentationStep(stepNumber);
  };

  const handleToggleDemo = () => {
    setIsDemoMode(!isDemoMode);
    showMessage(`Demo mode ${!isDemoMode ? 'enabled' : 'disabled'}`, 'success');
  };

  const handleToggleWorkflowSidebar = () => {
    setIsWorkflowSidebarCollapsed(prev => !prev);
  };

  const renderMainContent = () => {
    const stepInfo = WORKFLOW_STEPS.find(s => s.id === currentStep);
    
    switch (currentStep) {
      case 'api_input':
        return <ApiInput onStartWorkflow={handleStartWorkflow} initialApiKey={apiKey} initialProjectPrompt={projectPrompt} />;
      case 'completion':
        return <Completion onNewProject={handleNewProject} onDownloadWorkflow={handleDownloadWorkflow} />;
      case 'code_generation':
        return <CodeGenerationStep
          stepInfo={stepInfo}
          content={generatedContent[currentStep]}
          isLoading={isLoading}
          onApprove={() => handleApprove(currentStep)}
          onSubmitFeedback={(feedback) => handleSubmitFeedback(currentStep, feedback)}
          onDownloadStep={() => handleDownloadStep(currentStep)}
          onUpdateContent={(newCode) => {
            setGeneratedContent(prev => {
              const updated = { ...prev, [currentStep]: newCode };
              sessionStorage.saveGeneratedContent(updated);
              return updated;
            });
          }}
        />;
      default:
        if (!stepInfo) return null; // Should not happen
        return <EnhancedSdlcStep
          stepInfo={stepInfo}
          content={generatedContent[currentStep] ? marked.parse(generatedContent[currentStep]) : ''}
          isLoading={isLoading}
          onApprove={() => handleApprove(currentStep)}
          onSubmitFeedback={(feedback) => handleSubmitFeedback(currentStep, feedback)}
          onDownloadStep={() => handleDownloadStep(currentStep)}
          currentStep={currentStep}
          approvedSteps={Object.keys(approved).filter(key => approved[key])}
          allGeneratedContent={generatedContent}
        />;
    }
  };

  // Chatbot functions
  const toggleChatbot = () => {
    setIsChatbotOpen(!isChatbotOpen);
  };

  const handleChatMessage = async (message) => {
    if (!apiKey) {
      throw new Error('API key is required to use the chatbot');
    }

    setIsChatLoading(true);
    try {
      const projectContext = {
        projectPrompt,
        currentStep,
        generatedContent,
        workflowSteps: WORKFLOW_STEPS
      };
      const response = await generateChatResponse(message, apiKey, projectContext);
      return response;
    } catch (error) {
      console.error('Chat error:', error);
      throw error;
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <ErrorBoundary message="Failed to render application. Please refresh the page.">
      <div id="app" className="flex h-full overflow-hidden">
      {/* Conditional rendering based on presentation mode */}
      {isPresentationMode ? (
        <PresentationMode
          currentStep={presentationStep}
          onStepChange={handlePresentationStepChange}
          onExitPresentation={handleExitPresentationMode}
          sdlcData={{
            projectPrompt,
            generatedContent,
            approved,
            workflowSteps: WORKFLOW_STEPS
          }}
          demoMode={isDemoMode}
          onToggleDemo={handleToggleDemo}
        />
      ) : (
        <>
          <Sidebar
            steps={WORKFLOW_STEPS}
            currentStep={currentStep}
            approved={approved}
            generatedContent={generatedContent}
            isLoading={isLoading}
            onDownloadWorkflow={handleDownloadWorkflow}
            onNavigateToStep={handleNavigateToStep}
            onShowMessage={showMessage}
            onEnterPresentationMode={handleEnterPresentationMode}
            isCollapsed={isWorkflowSidebarCollapsed}
            onToggleCollapse={handleToggleWorkflowSidebar}
          />
          <main className="flex-1 p-2 sm:p-4 lg:p-8 overflow-y-auto min-w-0">
            {renderMainContent()}
          </main>
          
          {/* Floating Action Button for Diagram Showcase */}
          {currentStep !== 'api_input' && (
            <button
              onClick={() => setShowDiagramShowcase(true)}
              className="fixed bottom-6 right-6 bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 hover:shadow-xl z-40"
              title="View Interactive Diagram Features"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </button>
          )}
          
          {/* Chatbot Toggle Button */}
          <ChatbotToggle 
            onClick={toggleChatbot} 
            isOpen={isChatbotOpen}
          />
          
          {/* Chatbot Assistant */}
          <ChatbotAssistant 
            isOpen={isChatbotOpen}
            onClose={() => setIsChatbotOpen(false)}
            apiKey={apiKey}
            onSendMessage={handleChatMessage}
            isLoading={isChatLoading}
            projectPrompt={projectPrompt}
            currentStep={currentStep}
            generatedContent={generatedContent}
            workflowSteps={WORKFLOW_STEPS}
          />
        </>
      )}
      
      {/* Diagram Showcase Modal */}
      {showDiagramShowcase && (
        <DiagramShowcase onClose={() => setShowDiagramShowcase(false)} />
      )}
      
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={closeToast} 
        />
      )}
      </div>
    </ErrorBoundary>
  );
}

export default App;
