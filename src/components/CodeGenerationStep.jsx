import React, { useState, useRef, useEffect } from 'react';
import { Loader } from './ui';
import { Controls } from './layout';
import { AdvancedCodeEditor } from './editors';

function CodeGenerationStep({ stepInfo, content, isLoading, onApprove, onSubmitFeedback, onDownloadStep, onUpdateContent }) {
  const [editableCode, setEditableCode] = useState(content || '');
  const [previewCode, setPreviewCode] = useState(content || '');
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [autoUpdatePreview, setAutoUpdatePreview] = useState(true);
  const [updateTimeout, setUpdateTimeout] = useState(null);
  const iframeRef = useRef(null);

  // Update editable code when content changes
  useEffect(() => {
    if (content) {
      setEditableCode(content);
      setPreviewCode(content);
    }
  }, [content]);

  // Auto-update preview as user types (with debounce)
  useEffect(() => {
    if (autoUpdatePreview && editableCode !== previewCode) {
      // Clear previous timeout
      if (updateTimeout) clearTimeout(updateTimeout);
      
      // Set new timeout for debounced update
      const timeout = setTimeout(() => {
        setPreviewCode(editableCode);
        setPreviewKey(prev => prev + 1);
      }, 1000); // Update after 1 second of no typing
      
      setUpdateTimeout(timeout);
    }
    
    return () => {
      if (updateTimeout) clearTimeout(updateTimeout);
    };
  }, [editableCode, autoUpdatePreview, previewCode, updateTimeout]);

  const handleCodeChange = (value) => {
    setEditableCode(value);
  };

  const handleRunCode = () => {
    // Update preview code with current editable code
    setPreviewCode(editableCode);
    
    // Force iframe refresh by updating key
    setPreviewKey(prev => prev + 1);
    
    // Update the content in parent component if callback is provided
    if (onUpdateContent) {
      onUpdateContent(editableCode);
    }
  };

  const getCodeStats = () => {
    const lines = editableCode.split('\n').length;
    const chars = editableCode.length;
    const size = (new Blob([editableCode]).size / 1024).toFixed(2);
    return { lines, chars, size };
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(editableCode);
    // Show feedback
    alert('Code copied to clipboard!');
  };

  const handleFullPagePreview = () => {
    if (!previewCode) return;
    
    // Create a new window for full-page preview
    const previewWindow = window.open('', '_blank', 'width=1400,height=900,scrollbars=yes,resizable=yes');
    
    if (previewWindow) {
      // Write the current preview HTML content to the new window
      previewWindow.document.write(previewCode);
      previewWindow.document.close();
      
      // Set window title
      previewWindow.document.title = 'Live Preview - Full Page';
      
      // Focus the new window
      previewWindow.focus();
    } else {
      // Fallback: Show modal overlay if popup was blocked
      setShowFullPreview(true);
    }
  };

  const closeFullPreview = () => {
    setShowFullPreview(false);
  };

  return (
    <div>
      <h1 className="text-4xl font-bold text-gray-800 mb-6">{stepInfo.label}</h1>
      
      {/* Enhanced Code Stats Bar */}
      {editableCode && (
        <div className="grid grid-cols-4 gap-3 mb-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-sm text-gray-600 font-medium">Lines of Code</div>
            <div className="text-2xl font-bold text-blue-600">{getCodeStats().lines}</div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="text-sm text-gray-600 font-medium">Characters</div>
            <div className="text-2xl font-bold text-green-600">{getCodeStats().chars.toLocaleString()}</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <div className="text-sm text-gray-600 font-medium">File Size</div>
            <div className="text-2xl font-bold text-purple-600">{getCodeStats().size}KB</div>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <div className="text-sm text-gray-600 font-medium">Auto Update</div>
            <button
              onClick={() => setAutoUpdatePreview(!autoUpdatePreview)}
              className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${
                autoUpdatePreview
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-300 text-gray-700'
              }`}
            >
              {autoUpdatePreview ? '✓ On' : 'Off'}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-320px)]">
        {/* Left Panel: Code Editor */}
        <div className="w-full lg:w-1/2 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-2xl font-semibold text-gray-700">Code Editor</h2>
            <div className="flex gap-2">
              <button
                onClick={handleCopyCode}
                disabled={!editableCode || isLoading}
                className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
                title="Copy code to clipboard"
              >
                <i className="fas fa-copy"></i>
                Copy
              </button>
              <button
                onClick={handleRunCode}
                disabled={!editableCode || isLoading}
                className="bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
                title="Manually update preview"
              >
                <i className="fas fa-play"></i>
                {autoUpdatePreview ? 'Refresh' : 'Run'}
              </button>
            </div>
          </div>
          <div className="bg-gray-800 text-white rounded-xl shadow-md flex-grow flex flex-col overflow-hidden min-h-0 border-2 border-gray-700">
            {isLoading ? (
              <div className="p-4 flex-grow flex items-center justify-center">
                <Loader message="AI is generating beautiful code..." />
              </div>
            ) : (
              <div className="flex-grow min-h-0">
                <AdvancedCodeEditor
                  value={editableCode}
                  onChange={handleCodeChange}
                  language="html"
                  theme="vs-dark"
                  height="100%"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Live Preview Canvas */}
        <div className="w-full lg:w-1/2 flex flex-col">
          <div className="flex justify-between items-center mb-3 flex-shrink-0">
            <h2 className="text-2xl font-semibold text-gray-700">
              Live Design Preview
              {autoUpdatePreview && editableCode !== previewCode && (
                <span className="ml-2 text-sm text-amber-600 font-normal">
                  <i className="fas fa-sync animate-spin"></i> Updating...
                </span>
              )}
            </h2>
            {!isLoading && previewCode && (
              <button
                onClick={handleFullPagePreview}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 font-semibold"
                title="Open preview in full screen"
              >
                <i className="fas fa-expand"></i>
                Full Screen
              </button>
            )}
          </div>
          <div className="bg-white border-2 border-gray-300 rounded-xl shadow-lg flex-grow overflow-hidden flex flex-col">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader message="Preparing preview..." />
              </div>
            ) : previewCode ? (
              <>
                {/* Preview Info Bar */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200 px-4 py-2 text-xs text-gray-700">
                  <i className="fas fa-info-circle"></i> Responsive preview • Use full screen for better experience
                </div>
                <iframe
                  key={previewKey}
                  ref={iframeRef}
                  srcDoc={previewCode}
                  className="w-full h-full border-0 flex-grow"
                  title="Live Preview"
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <i className="fas fa-eye text-5xl mb-4 text-gray-400"></i>
                <p className="text-lg font-semibold">No Preview Yet</p>
                <p className="text-sm text-gray-500 mt-2">Your design will appear here</p>
                <p className="text-xs text-gray-400 mt-4">Edit code and click Run to see the live preview</p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {!isLoading && previewCode && (
        <Controls 
          onApprove={onApprove}
          onSubmitFeedback={onSubmitFeedback}
          onDownloadStep={onDownloadStep}
        />
      )}

      {/* Full-page preview modal overlay (fallback for blocked popups) */}
      {showFullPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full h-full max-w-7xl max-h-[95vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <h3 className="text-lg font-semibold text-gray-800">Full Page Preview</h3>
              <button
                onClick={closeFullPreview}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold transition-colors"
                title="Close preview"
              >
                ×
              </button>
            </div>
            <div className="flex-1 p-4 overflow-auto">
              <iframe 
                srcDoc={previewCode || ''} 
                className="w-full h-full border border-gray-300 rounded-lg" 
                title="Full Page Live Preview"
                sandbox="allow-scripts allow-same-origin allow-forms"
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CodeGenerationStep;