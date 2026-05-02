import React from 'react';

const PresentationStep = ({ stepData, sdlcData = {} }) => {
  const workflowSteps = sdlcData.workflowSteps || [];
  const generatedContent = sdlcData.generatedContent || {};
  const approved = sdlcData.approved || {};
  const projectPrompt = sdlcData.projectPrompt || '';
  const summary = sdlcData.presentationSummary || {};

  const contentByStep = workflowSteps.reduce((acc, step) => {
    const content = generatedContent[step.id];
    if (content && content.trim()) {
      acc[step.id] = {
        ...step,
        content,
        excerpt: content.replace(/\s+/g, ' ').trim().slice(0, 240),
        isApproved: Boolean(approved[step.id]),
      };
    }
    return acc;
  }, {});

  const toneClasses = {
    sky: 'text-sky-200',
    emerald: 'text-emerald-200',
    amber: 'text-amber-200',
    violet: 'text-violet-200',
    cyan: 'text-cyan-200',
  };

  const pill = (label, value, tone = 'cyan') => (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="text-[11px] uppercase tracking-[0.3em] text-white/45">{label}</div>
      <div className={`mt-1 text-sm font-semibold ${toneClasses[tone] || toneClasses.cyan}`}>{value}</div>
    </div>
  );

  const excerptCard = (title, stepId, fallback) => {
    const step = contentByStep[stepId];
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm shadow-lg shadow-black/10">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <span className={`text-xs px-3 py-1 rounded-full ${step ? 'bg-emerald-500/20 text-emerald-200' : 'bg-white/10 text-white/60'}`}>
            {step ? (step.isApproved ? 'Approved' : 'Draft') : 'Pending'}
          </span>
        </div>
        <p className="text-sm text-white/70 leading-6">
          {step ? step.excerpt : fallback}
        </p>
      </div>
    );
  };

  const renderStepContent = () => {
    switch (stepData.id) {
      case 1:
        return (
          <div className="space-y-8">
            <section className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8 backdrop-blur-xl shadow-2xl shadow-black/20">
              <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-cyan-200">
                    Executive summary
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold leading-tight text-white">
                    {projectPrompt || 'Project overview'}
                  </h2>
                  <p className="max-w-3xl text-white/70 text-base md:text-lg leading-8">
                    Presentation mode now reflects the live workflow. This slide introduces the project, the current delivery status, and the overall business story.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3">
                    {pill('Generated', summary.contentCount || 0, 'sky')}
                    {pill('Approved', summary.approvedCount || 0, 'emerald')}
                    {pill('Pending', summary.pendingCount || 0, 'amber')}
                    {pill('Steps', workflowSteps.length || 0, 'violet')}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/20 p-5">
                  <h3 className="text-sm uppercase tracking-[0.3em] text-white/50 mb-4">Delivery snapshot</h3>
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-white/5 p-4">
                      <div className="text-white/50 text-xs uppercase tracking-[0.25em]">Current status</div>
                      <div className="mt-2 text-xl font-semibold text-white">Presentation is linked to workflow state</div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white/5 p-4">
                        <div className="text-white/50 text-xs uppercase tracking-[0.25em]">Audience focus</div>
                        <div className="mt-2 text-sm text-white/80 leading-6">Business value, architecture, implementation confidence, and go-live readiness.</div>
                      </div>
                      <div className="rounded-2xl bg-white/5 p-4">
                        <div className="text-white/50 text-xs uppercase tracking-[0.25em]">Presentation style</div>
                        <div className="mt-2 text-sm text-white/80 leading-6">Cinematic, data-driven, and tuned for a live presenter.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {excerptCard('Requirements', 'requirements', 'Requirements content will appear here once the workflow generates it.')}
              {excerptCard('Design', 'design_docs', 'Architecture, data model, and integration details appear here once generated.')}
              {excerptCard('Infrastructure', 'infrastructure', 'Deployment, cloud services, and observability details appear here once generated.')}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            {excerptCard('Requirements output', 'requirements', 'Requirements analysis will display the generated business, functional, and non-functional scope here.')}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pill('Business goals', 'Captured from prompt', 'sky')}
              {pill('Acceptance criteria', 'SMART targets defined', 'emerald')}
              {pill('Risk posture', 'Shown in downstream slides', 'amber')}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            {excerptCard('System design', 'design_docs', 'The architecture narrative, data model, and integration design will appear here.')}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pill('Frontend', 'React-driven presentation', 'sky')}
              {pill('Backend', 'Model-backed generation pipeline', 'violet')}
              {pill('Data', 'Workflow output and summaries', 'emerald')}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {excerptCard('Code generation', 'code_generation', 'The implementation slide will show the generated production code and its approach.')}
              {excerptCard('Security review', 'security_review', 'Security findings, risk levels, and remediation guidance appear here once generated.')}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {excerptCard('Code review', 'code_review', 'Code review findings and quality recommendations appear here once generated.')}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm space-y-4">
                <h3 className="text-lg font-semibold text-white">Implementation signals</h3>
                <div className="space-y-3">
                  {pill('Build readiness', contentByStep.code_generation ? 'Generated' : 'Pending', 'emerald')}
                  {pill('Security posture', contentByStep.security_review ? 'Reviewed' : 'Awaiting review', 'amber')}
                  {pill('Quality gate', contentByStep.code_review ? 'Reviewed' : 'Awaiting review', 'sky')}
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            {excerptCard('Deployment strategy', 'deployment', 'Deployment readiness will appear here once the workflow reaches the release planning stage.')}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pill('Testing', contentByStep.security_review || contentByStep.code_review ? 'Aligned' : 'Pending', 'emerald')}
              {pill('Documentation', contentByStep.documentation ? 'Ready' : 'Pending', 'sky')}
              {pill('Monitoring', contentByStep.monitoring ? 'Configured' : 'Pending', 'violet')}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-8">
            <section className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8 backdrop-blur-xl shadow-2xl shadow-black/20">
              <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-start">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-400/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-fuchsia-200">
                    Closeout
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold leading-tight text-white">Ready for handoff</h2>
                  <p className="max-w-2xl text-white/70 text-base md:text-lg leading-8">
                    Use this final slide to summarize the delivery, call out decisions or risks, and hand the audience toward deployment or approval.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3">
                    {pill('Live sections', summary.contentCount || 0, 'sky')}
                    {pill('Approvals', summary.approvedCount || 0, 'emerald')}
                    {pill('Pending', summary.pendingCount || 0, 'amber')}
                    {pill('Confidence', 'High', 'violet')}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/20 p-5 space-y-4">
                  <div className="rounded-2xl bg-white/5 p-4">
                    <div className="text-white/50 text-xs uppercase tracking-[0.25em]">Talking point</div>
                    <div className="mt-2 text-white font-medium leading-7">Summarize the business value, the delivery status, and the next decision.</div>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <div className="text-white/50 text-xs uppercase tracking-[0.25em]">Audience prompt</div>
                    <div className="mt-2 text-white/80 text-sm leading-7">Ask whether the audience wants a deeper dive into the code, architecture, or release plan.</div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {excerptCard('Deployment', 'deployment', 'Deployment planning will appear here once generated.')}
              {excerptCard('Documentation', 'documentation', 'Documentation and handoff details will appear here once generated.')}
              {excerptCard('Monitoring', 'monitoring', 'Monitoring, alerting, and support details will appear here once generated.')}
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center text-white py-16">
            <div className="text-6xl mb-4">🚀</div>
            <h2 className="text-2xl font-bold mb-2">SDLC Step {stepData.id}</h2>
            <p className="text-white/70">Step content loading...</p>
          </div>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 md:p-8 overflow-y-auto">
      <div className="text-center mb-8">
        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r ${stepData.color} mb-4 shadow-2xl shadow-black/30`}>
          <i className={`${stepData.icon} text-white text-2xl`}></i>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">{stepData.title}</h1>
        <h2 className="text-xl text-white/80 mb-4">{stepData.subtitle}</h2>
        <p className="text-white/70 max-w-2xl mx-auto leading-7">{stepData.description}</p>
      </div>

      <div className="flex-1">
        {renderStepContent()}
      </div>
    </div>
  );
};

export default PresentationStep;
