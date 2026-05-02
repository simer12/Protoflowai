import React from 'react';
import { WorkingMindMap } from '../visualizations';
import { generateMindmapContent } from '../../utils/diagramContentGenerator';

/**
 * MindMapView
 * Renders dynamically generated mind maps populated with context from previous phases
 * Diagrams automatically populate with content, no text context panels
 */
function MindMapView({ stepId, context, allGeneratedContent = {}, stepLabel = '' }) {
  const getTopic = () => {
    const topicMap = {
      'requirements': 'Project Requirements & Goals',
      'user_stories': 'User Journey & Feature Requirements',
      'design_docs': 'Design Decisions & Architecture',
      'infrastructure': 'Infrastructure & Deployment',
      'security_review': 'Security Review & Compliance',
      'documentation': 'Documentation Strategy',
      'monitoring': 'Monitoring & Observability'
    };
    return topicMap[stepId] || 'Project Brainstorming';
  };

  const getTitle = () => {
    const titleMap = {
      'requirements': 'Requirements Mind Map',
      'user_stories': 'User Journey Mapping',
      'design_docs': 'Design Thinking Map',
      'infrastructure': 'Infrastructure Planning',
      'security_review': 'Security Assessment Map',
      'documentation': 'Documentation Structure',
      'monitoring': 'Monitoring & Ops Map'
    };
    return titleMap[stepId] || 'Mind Map';
  };

  // Generate mindmap content from context - nodes and edges from previous phases
  const { nodes: generatedNodes, edges: generatedEdges } = generateMindmapContent(stepId, allGeneratedContent);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">{getTitle()}</h3>
      
      {/* Mind Map - Automatically populated with generated content */}
      <WorkingMindMap 
        topic={getTopic()} 
        initialNodes={generatedNodes}
        initialEdges={generatedEdges}
      />
    </div>
  );
}

export default MindMapView;
