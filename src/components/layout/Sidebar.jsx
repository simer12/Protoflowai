import React from 'react';
import PropTypes from 'prop-types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function Sidebar({ steps, currentStep, approved, generatedContent, isLoading, onDownloadWorkflow, onNavigateToStep, onShowMessage, onEnterPresentationMode, isCollapsed, onToggleCollapse }) {
  const approvedCount = Object.values(approved).filter(Boolean).length;
  const totalSteps = steps.length - 1; 
  const progress = totalSteps > 0 ? (approvedCount / totalSteps) * 100 : 0;

  const getStepIndex = (stepId) => {
    return steps.findIndex(step => step.id === stepId);
  };

  const getCurrentStepIndex = () => {
    return getStepIndex(currentStep);
  };

  const isStepAccessible = (step) => {
    // Always allow access to getting started
    if (step.id === 'api_input') return true;
    
    const stepIndex = getStepIndex(step.id);
    const currentIndex = getCurrentStepIndex();
    
    // Allow access to:
    // 1. Current step (even if it's loading)
    // 2. Any previous step (steps with lower index)
    // 3. Steps that have generated content or are approved
    return (
      step.id === currentStep ||                    // Current step
      stepIndex < currentIndex ||                   // Previous steps
      generatedContent[step.id] ||                  // Has content
      approved[step.id]                             // Is approved
    );
  };

  const handleStepClick = (step) => {
    if (step.id === 'api_input') {
      onNavigateToStep(step.id);
    } else if (isStepAccessible(step)) {
      onNavigateToStep(step.id);
    } else {
      // Show a toast notification for inaccessible steps
      if (onShowMessage) {
        onShowMessage(`Cannot navigate to "${step.label}" yet. Please complete the previous steps first or generate content for this step.`, 'error');
      }
    }
  };

  return (
    <aside
      className="bg-white border-r border-gray-200 p-1 flex flex-col overflow-hidden transition-all duration-300"
      style={{ flex: isCollapsed ? '0 0 56px' : '0 0 280px', height: '100%', maxHeight: 'none' }}
      role="navigation"
      aria-label="SDLC Workflow Navigation"
    >
      <div className="flex-shrink-0 mb-1">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} gap-1`}>
          {!isCollapsed && (
            <div className="min-w-0 text-center flex-1">
              <h1 className="text-lg font-bold text-blue-600 text-center">✨ Flow</h1>
              <p className="text-center text-gray-500 text-sm leading-tight">Project Steps</p>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="h-7 w-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center flex-shrink-0"
            aria-label={isCollapsed ? 'Expand workflow sidebar' : 'Collapse workflow sidebar'}
            title={isCollapsed ? 'Expand workflow sidebar' : 'Collapse workflow sidebar'}
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto min-h-0">
        <nav className="space-y-2 flex flex-col" aria-label="Workflow Steps">
          {steps.map(step => {
            const isCurrent = step.id === currentStep;
            const isAccessible = isStepAccessible(step);
            const hasContent = generatedContent[step.id];
            const isApproved = approved[step.id];
            const isCurrentAndLoading = isCurrent && isLoading;
            const stepIndex = getStepIndex(step.id);
            const currentIndex = getCurrentStepIndex();
            const isPreviousStep = stepIndex < currentIndex && stepIndex !== 0; // Not including api_input
            
            // Determine the status icon
            let statusIcon = '';
            if (isApproved) {
              statusIcon = '✅';
            } else if (isCurrentAndLoading) {
              statusIcon = '⏳';
            } else if (hasContent && !isApproved && step.id !== 'api_input') {
              statusIcon = '🔵';
            }
            // Removed: } else if (!isAccessible && step.id !== 'api_input') {
            // This hides the lock icon to save space
            
            return (
              <button
                key={step.id}
                onClick={() => handleStepClick(step)}
                disabled={!isAccessible && step.id !== 'api_input'}
                className={`step-item ${isAccessible ? 'accessible' : 'locked'} w-full flex items-center gap-2 ${isCollapsed ? 'justify-center px-1 py-1' : 'px-2 py-2'} rounded-md relative transition-colors text-base leading-tight ${
                  isCurrent 
                    ? isCurrentAndLoading 
                      ? 'bg-yellow-100 font-bold border-l-4 border-yellow-500 animate-pulse cursor-wait' 
                      : 'bg-blue-100 font-bold border-l-4 border-blue-500 cursor-pointer'
                    : isAccessible 
                      ? isPreviousStep && hasContent
                        ? 'hover:bg-green-50 cursor-pointer'
                        : 'hover:bg-gray-100 cursor-pointer'
                      : 'opacity-60 cursor-not-allowed'
                }`}
                aria-current={isCurrent ? 'page' : undefined}
                aria-label={
                  isCurrentAndLoading
                    ? `${step.label} - Currently generating content...`
                    : !isAccessible && step.id !== 'api_input' 
                      ? `${step.label} - Locked. Cannot navigate yet. This is a future step.`
                      : hasContent 
                        ? `${step.label} - Navigate to this step (Content available)`
                        : step.id === 'api_input' 
                          ? 'Getting Started - Navigate to start'
                          : isPreviousStep
                            ? `${step.label} - Previous step (Accessible)`
                            : `${step.label} - No content generated yet`
                }
                aria-disabled={!isAccessible && step.id !== 'api_input'}
                title={step.label}
              >
                {/* Icon */}
                <span 
                  className={`${isCollapsed ? 'w-5' : 'w-8'} text-center flex-shrink-0`}
                  aria-hidden="true"
                  style={{ color: step.color, fontSize: '1.75rem' }}
                >
                  {step.icon ? <i className={`fas ${step.icon}`}></i> : '📋'}
                </span>
                
                {/* Step Label */}
                {!isCollapsed && (
                  <span className={`flex-1 text-left text-xs leading-tight line-clamp-2 ${isAccessible ? 'text-gray-700' : 'text-gray-400'}`}>
                    {step.label}
                  </span>
                )}
                
                {/* Status Indicator */}
                {!isCollapsed && statusIcon && (
                  <span 
                    className="text-base flex-shrink-0 ml-0.5"
                    aria-label={
                      isApproved ? 'Approved' :
                      isCurrentAndLoading ? 'Generating...' :
                      hasContent ? 'Content available' :
                      'Locked'
                    }
                  >
                    {statusIcon}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
      <div className="flex-shrink-0 mt-0.5">
        {!isCollapsed && (
          <>
            <hr className="my-0.5" />
            <p className="text-base text-gray-600 mb-0.5">Progress: {approvedCount}/{totalSteps} approved</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
          </>
        )}
        {currentStep !== 'api_input' && !isCollapsed && (
          <>
            <button 
              onClick={onEnterPresentationMode}
              className="mt-1 w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1 text-base"
              title="Enter presentation mode for stakeholder demos"
            >
              <i className="fas fa-presentation-screen"></i>
              🎯 Presentation Mode
            </button>
            <button onClick={() => onDownloadWorkflow(false)} className="mt-1 w-full bg-gray-700 hover:bg-gray-800 text-white font-bold py-2 px-3 rounded-lg transition-colors text-base">
              📦 Download Full Workflow
            </button>
          </>
        )}
      </div>
    </aside>
  );
}


Sidebar.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      icon: PropTypes.string,
      color: PropTypes.string,
    })
  ).isRequired,
  currentStep: PropTypes.string.isRequired,
  approved: PropTypes.objectOf(PropTypes.bool).isRequired,
  generatedContent: PropTypes.objectOf(PropTypes.string).isRequired,
  isLoading: PropTypes.bool,
  onDownloadWorkflow: PropTypes.func,
  onNavigateToStep: PropTypes.func.isRequired,
  onShowMessage: PropTypes.func,
  onEnterPresentationMode: PropTypes.func,
  isCollapsed: PropTypes.bool,
  onToggleCollapse: PropTypes.func,
};

Sidebar.defaultProps = {
  isLoading: false,
  onDownloadWorkflow: () => {},
  onShowMessage: () => {},
  onEnterPresentationMode: () => {},
  isCollapsed: false,
  onToggleCollapse: () => {},
};

export default Sidebar;