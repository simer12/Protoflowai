import React, { useMemo, useState, useEffect } from 'react';
import PresentationStep from './PresentationStep';
import PresentationControls from './PresentationControls';
import InteractiveDemo from '../InteractiveDemo';

const PresentationMode = ({ 
  currentStep = 1, 
  onStepChange,
  onExitPresentation,
  sdlcData = {},
  demoMode = false,
  onToggleDemo 
}) => {
  const [presentationStep, setPresentationStep] = useState(currentStep);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [presentationTimer, setPresentationTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const workflowSteps = sdlcData.workflowSteps || [];
  const generatedContent = sdlcData.generatedContent || {};
  const approved = sdlcData.approved || {};
  const projectPrompt = sdlcData.projectPrompt || 'Untitled project';

  const contentEntries = useMemo(() => {
    return workflowSteps
      .map(step => {
        const content = generatedContent[step.id];
        return {
          ...step,
          hasContent: Boolean(content && content.trim()),
          isApproved: Boolean(approved[step.id]),
          excerpt: content ? content.replace(/\s+/g, ' ').trim().slice(0, 180) : '',
        };
      })
      .filter(step => step.id !== 'api_input');
  }, [workflowSteps, generatedContent, approved]);

  const approvedCount = contentEntries.filter(step => step.isApproved).length;
  const contentCount = contentEntries.filter(step => step.hasContent).length;
  const pendingCount = contentEntries.length - contentCount;

  const presentationSteps = useMemo(() => {
    const overviewSteps = contentEntries.slice(0, 3).map(step => step.label).filter(Boolean);
    const codeSection = contentEntries.find(step => step.id === 'code_generation');
    const qaSection = contentEntries.filter(step => ['security_review', 'code_review'].includes(step.id));

    return [
      {
        id: 1,
        title: 'Project Snapshot',
        subtitle: 'What we are building',
        icon: 'fas fa-compass',
        color: 'from-cyan-500 to-blue-600',
        description: 'A concise executive summary of the project scope, status, and delivery health.',
        keyPoints: [
          'Project goal and business outcome',
          `${contentCount} phases with generated content`,
          `${approvedCount} phases approved by reviewers`,
          pendingCount > 0 ? `${pendingCount} phases still waiting on content or approval` : 'All core phases are ready for handoff',
        ],
      },
      {
        id: 2,
        title: 'Workflow Progress',
        subtitle: 'Where the team is now',
        icon: 'fas fa-route',
        color: 'from-blue-600 to-indigo-600',
        description: 'A live view of the SDLC pipeline, showing what is complete, in progress, and next.',
        keyPoints: overviewSteps.length > 0 ? overviewSteps : ['Requirements', 'Design', 'Implementation', 'Validation'],
      },
      {
        id: 3,
        title: 'Architecture Story',
        subtitle: 'How the solution hangs together',
        icon: 'fas fa-drafting-compass',
        color: 'from-indigo-600 to-purple-600',
        description: 'The technical design story pulled directly from the generated design and infrastructure outputs.',
        keyPoints: [
          generatedContent.design_docs ? 'Design documentation has been generated' : 'Design documentation is still pending',
          generatedContent.infrastructure ? 'Infrastructure plan is available' : 'Infrastructure plan is still pending',
          'Surface the stack, data model, and integration path in presentation mode',
          'Use actual project outputs instead of placeholder slides',
        ],
      },
      {
        id: 4,
        title: 'Build and Quality',
        subtitle: 'Implementation confidence',
        icon: 'fas fa-shield-halved',
        color: 'from-emerald-500 to-teal-600',
        description: 'The build, review, and security story that tells the audience whether the app is production ready.',
        keyPoints: [
          codeSection ? 'Code generation has a concrete implementation' : 'Code generation still needs to be completed',
          qaSection.some(step => step.hasContent) ? 'Security and code review findings are available' : 'Security and code review findings are pending',
          'Highlight approval state and reviewer confidence',
          'Show only the most important risks and remediations',
        ],
      },
      {
        id: 5,
        title: 'Delivery Readiness',
        subtitle: 'Go-live and support posture',
        icon: 'fas fa-rocket',
        color: 'from-orange-500 to-pink-600',
        description: 'A decision-oriented summary of deployment, documentation, and monitoring readiness.',
        keyPoints: [
          generatedContent.deployment ? 'Deployment strategy is defined' : 'Deployment strategy still needs to be generated',
          generatedContent.documentation ? 'Documentation is ready for the handoff' : 'Documentation still needs to be drafted',
          generatedContent.monitoring ? 'Monitoring and alerting are planned' : 'Monitoring plan is still pending',
          'Close with risks, next actions, and owner responsibilities',
        ],
      },
      {
        id: 6,
        title: 'Presenter Close',
        subtitle: 'Final talking points and next steps',
        icon: 'fas fa-microphone-lines',
        color: 'from-fuchsia-500 to-violet-600',
        description: 'A final summary slide that gives the presenter a clean close and a strong call to action.',
        keyPoints: [
          'Summarize the business value delivered',
          'Call out the top two risks or decisions',
          'State the next milestone clearly',
          'Invite questions or approvals',
        ],
      },
    ];
  }, [contentEntries, contentCount, approvedCount, pendingCount, generatedContent]);

  // Timer effect
  useEffect(() => {
    let interval;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setPresentationTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        previousStep();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (isFullscreen) {
          exitFullscreen();
        } else {
          onExitPresentation();
        }
      } else if (e.key === 'F11') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setShowNotes(!showNotes);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [presentationStep, isFullscreen, showNotes]);

  const nextStep = () => {
    if (presentationStep < presentationSteps.length) {
      const newStep = presentationStep + 1;
      setPresentationStep(newStep);
      onStepChange && onStepChange(newStep);
    }
  };

  const previousStep = () => {
    if (presentationStep > 1) {
      const newStep = presentationStep - 1;
      setPresentationStep(newStep);
      onStepChange && onStepChange(newStep);
    }
  };

  const goToStep = (stepId) => {
    setPresentationStep(stepId);
    onStepChange && onStepChange(stepId);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const exitFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    setIsFullscreen(false);
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setPresentationTimer(0);
    setIsTimerRunning(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentStepData = presentationSteps[presentationStep - 1];
  const selectedStep = workflowSteps.find(step => step.id === currentStepData?.id);

  return (
    <div className="presentation-mode h-screen bg-[#07111f] text-white flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.24),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(168,85,247,0.20),_transparent_28%),linear-gradient(135deg,_#050b14_0%,_#07111f_45%,_#0a1628_100%)]" />
      <div className="absolute inset-0 opacity-[0.12] pointer-events-none bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:36px_36px]" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-4 md:px-6 bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <i className="fas fa-presentation-screen text-cyan-300 text-xl"></i>
            <div>
              <h1 className="text-white font-bold text-lg md:text-xl">SDLC Presentation</h1>
              <p className="text-white/60 text-xs md:text-sm truncate max-w-[24rem]">{projectPrompt}</p>
            </div>
          </div>
          <div className="text-white text-opacity-70 text-sm">
            Step {presentationStep} of {presentationSteps.length}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Timer */}
          <div className="flex items-center gap-2 text-white">
            <button
              onClick={toggleTimer}
              className="text-sm hover:text-cyan-300 transition-colors"
            >
              <i className={`fas ${isTimerRunning ? 'fa-pause' : 'fa-play'}`}></i>
            </button>
            <span className="font-mono text-sm">{formatTime(presentationTimer)}</span>
            <button
              onClick={resetTimer}
              className="text-sm hover:text-cyan-300 transition-colors"
            >
              <i className="fas fa-redo"></i>
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNotes(!showNotes)}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                showNotes 
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30' 
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <i className="fas fa-sticky-note mr-1"></i>
              Notes
            </button>
            
            <button
              onClick={onToggleDemo}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                demoMode 
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' 
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <i className="fas fa-play-circle mr-1"></i>
              Demo
            </button>

            <button
              onClick={toggleFullscreen}
              className="px-3 py-1 rounded text-sm bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <i className="fas fa-expand mr-1"></i>
              Fullscreen
            </button>

            <button
              onClick={onExitPresentation}
              className="px-3 py-1 rounded text-sm bg-rose-600 text-white hover:bg-rose-700 transition-colors"
            >
              <i className="fas fa-times mr-1"></i>
              Exit
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex min-h-0">
        {/* Presentation Step */}
        <div className="flex-1 flex flex-col min-h-0">
          {demoMode ? (
            <InteractiveDemo 
              currentStep={presentationStep}
              stepData={currentStepData}
              sdlcData={sdlcData}
            />
          ) : (
            <PresentationStep 
              stepData={currentStepData}
              sdlcData={{
                ...sdlcData,
                workflowSteps,
                selectedStep,
                generatedContent,
                approved,
                projectPrompt,
                presentationSummary: {
                  approvedCount,
                  contentCount,
                  pendingCount,
                },
              }}
            />
          )}
        </div>

        {/* Notes Panel */}
        {showNotes && (
          <div className="w-full md:w-96 bg-black/30 backdrop-blur-xl border-l border-white/10 p-4 md:p-5 overflow-y-auto">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-base">
              <i className="fas fa-sticky-note text-cyan-300"></i>
              Presenter Notes
            </h3>
            <div className="text-white/80 text-sm space-y-3">
              <div className="bg-white/10 rounded-xl p-4 border border-white/10">
                <h4 className="font-medium mb-2 text-white">Key Talking Points</h4>
                <ul className="space-y-2 text-xs leading-relaxed">
                  {currentStepData.keyPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-cyan-300 mt-0.5">•</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-white/10 rounded-xl p-4 border border-white/10">
                <h4 className="font-medium mb-2 text-white">Timing Guide</h4>
                <p className="text-xs leading-relaxed">Suggested duration: 3-5 minutes per slide, with 30-45 seconds reserved for transitions and questions.</p>
              </div>

              <div className="bg-white/10 rounded-xl p-4 border border-white/10">
                <h4 className="font-medium mb-2 text-white">Context Snapshot</h4>
                <div className="text-xs space-y-2 leading-relaxed">
                  <div>Project: {projectPrompt.slice(0, 80)}</div>
                  <div>Content ready: {contentCount} phases</div>
                  <div>Approved: {approvedCount} phases</div>
                  <div>Pending: {pendingCount} phases</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Navigation Controls */}
      <PresentationControls
        currentStep={presentationStep}
        totalSteps={presentationSteps.length}
        onPrevious={previousStep}
        onNext={nextStep}
        onGoToStep={goToStep}
        steps={presentationSteps}
      />

      {/* Progress Indicator */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-20">
        <div 
          className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-fuchsia-400 transition-all duration-500"
          style={{ width: `${(presentationStep / presentationSteps.length) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default PresentationMode;