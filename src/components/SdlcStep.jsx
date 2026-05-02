import React from 'react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { Loader } from './ui';
import { Controls } from './layout';

function SdlcStep({ stepInfo, content, isLoading, onApprove, onSubmitFeedback, onDownloadStep }) {
  return (
    <div>
      <h1 className="text-4xl font-bold text-gray-800 mb-6">{stepInfo.label}</h1>
      <div className="bg-white p-8 rounded-xl shadow-md min-h-[400px]">
        {isLoading ? (
          <Loader message="AI is generating content..." />
        ) : (
          <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parse(content || '')) }} />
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

export default SdlcStep;