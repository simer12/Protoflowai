import React from 'react';

const PresentationControls = ({ 
  currentStep, 
  totalSteps, 
  onPrevious, 
  onNext, 
  onGoToStep, 
  steps = [] 
}) => {
  return (
    <div className="bg-black/25 backdrop-blur-xl border-t border-white/10 p-3 md:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Previous Button */}
        <button
          onClick={onPrevious}
          disabled={currentStep === 1}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition-all min-h-[48px] lg:min-w-[140px] ${
            currentStep === 1
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          <i className="fas fa-chevron-left"></i>
          Previous
        </button>

        {/* Step Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 px-1 lg:flex-1 lg:justify-center">
          {steps.map((step) => (
            <button
              key={step.id}
              onClick={() => onGoToStep(step.id)}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 shrink-0 ${
                currentStep === step.id
                  ? `bg-gradient-to-r ${step.color} text-white scale-110 shadow-lg`
                  : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
              }`}
              title={step.title}
            >
              {step.id}
            </button>
          ))}
        </div>

        {/* Next Button */}
        <button
          onClick={onNext}
          disabled={currentStep === totalSteps}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition-all min-h-[48px] lg:min-w-[140px] ${
            currentStep === totalSteps
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          Next
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>

      {/* Step Info */}
      <div className="flex flex-col sm:flex-row items-center justify-center mt-3 gap-2 sm:gap-4 text-white/70 text-xs sm:text-sm text-center">
        <span>Step {currentStep} of {totalSteps}</span>
        <span className="hidden sm:inline">•</span>
        <span>Use arrow keys or tap a step to navigate</span>
        <span className="hidden sm:inline">•</span>
        <span>Press N for notes, F11 for fullscreen</span>
      </div>
    </div>
  );
};

export default PresentationControls;