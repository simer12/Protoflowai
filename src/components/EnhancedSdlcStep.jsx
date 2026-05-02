import React, { useState } from 'react';
import { Loader } from './ui';
import { Controls } from './layout';
import ViewTabs from './views/ViewTabs';
import DiagramRenderer from './views/DiagramRenderer';
import { getAvailableViews } from './views/viewConfig';

/**
 * EnhancedSdlcStep
 * 
 * Container component that orchestrates different views for SDLC steps.
 * Responsibilities:
 * - Display step information
 * - Switch between different view types (content, diagrams, wireframes, etc.)
 * - Handle loading states
 * - Integrate approval/feedback controls
 * - Compute and pass enriched diagram context to view components
 * 
 * All view-specific rendering logic is delegated to specialized view components.
 */
function EnhancedSdlcStep({ 
  stepInfo, 
  content, 
  isLoading, 
  onApprove, 
  onSubmitFeedback, 
  onDownloadStep,
  currentStep,
  approvedSteps = [],
  allGeneratedContent = {}
}) {
  const [activeView, setActiveView] = useState('content');
  const availableViews = getAvailableViews(stepInfo.id);

  return (
    <div>
      <h1 className="text-4xl font-bold text-gray-800 mb-6">{stepInfo.label}</h1>
      
      {/* View Tabs */}
      <ViewTabs 
        availableViews={availableViews}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      {/* Content Area */}
      <div className="bg-white p-8 rounded-xl shadow-md min-h-[400px]">
        {isLoading ? (
          <Loader message="AI is generating content..." />
        ) : (
          <div>
            {activeView === 'content' && availableViews.length > 1 && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800 text-sm">
                  <strong>💡 Interactive Features Available!</strong> This step includes interactive diagrams. 
                  Use the tabs above to switch between textual content and visual tools like flowcharts, wireframes, 
                  architecture diagrams, and mind maps.
                </p>
              </div>
            )}
            <DiagramRenderer 
              activeView={activeView}
              stepId={stepInfo.id}
              content={content}
              allGeneratedContent={allGeneratedContent}
              stepLabel={stepInfo.label}
            />
          </div>
        )}
      </div>

      {!isLoading && content && (
        <Controls 
          onApprove={onApprove}
          onSubmitFeedback={onSubmitFeedback}
          onDownloadStep={onDownloadStep}
        />
      )}
    </div>
  );
}

export default EnhancedSdlcStep;