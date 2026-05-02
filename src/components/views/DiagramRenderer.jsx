import React from 'react';
import MarkdownContentView from './MarkdownContentView';
import WireframeView from './WireframeView';
import ArchitectureView from './ArchitectureView';
import MindMapView from './MindMapView';
import { buildDiagramPrompt } from '../../utils/diagramContextBuilder';

/**
 * DiagramRenderer
 * Determines which view to render based on activeView type
 * Passes enriched context to diagram components for consistency
 * Decouples view logic from EnhancedSdlcStep
 */
function DiagramRenderer({ activeView, stepId, content, allGeneratedContent = {}, stepLabel = '' }) {
  // Build enriched context for diagrams based on type
  const getDiagramType = () => {
    switch (activeView) {
      case 'wireframe': return 'wireframe';
      case 'architecture': return 'architecture';
      case 'mindmap': return 'mindmap';
      default: return null;
    }
  };

  const diagramType = getDiagramType();
  const enrichedContext = diagramType 
    ? buildDiagramPrompt(diagramType, stepId, allGeneratedContent, '')
    : null;

  switch (activeView) {
    case 'wireframe':
      return <WireframeView stepId={stepId} context={enrichedContext} allGeneratedContent={allGeneratedContent} />;

    case 'architecture':
      return <ArchitectureView stepId={stepId} context={enrichedContext} allGeneratedContent={allGeneratedContent} />;

    case 'mindmap':
      return <MindMapView stepId={stepId} context={enrichedContext} allGeneratedContent={allGeneratedContent} stepLabel={stepLabel} />;

    case 'content':
    default:
      return <MarkdownContentView content={content} />;
  }
}

export default DiagramRenderer;
