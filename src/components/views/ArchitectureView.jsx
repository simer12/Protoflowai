import React from 'react';
import { ArchitectureDiagram } from '../visualizations';
import { generateArchitectureContent } from '../../utils/diagramContentGenerator';

/**
 * ArchitectureView
 * Renders dynamically generated architecture diagrams
 * Populated with tech stack and components extracted from previous phases
 */
function ArchitectureView({ stepId, context, allGeneratedContent = {} }) {
  const getArchitectureType = () => {
    const typeMap = {
      'design_docs': 'web_app',
      'infrastructure': 'cloud_infrastructure',
      'code_generation': 'microservices',
      'deployment': 'web_app',
      'monitoring': 'web_app'
    };
    return typeMap[stepId] || 'web_app';
  };

  const getTitle = () => {
    const titleMap = {
      'design_docs': 'System Architecture Design',
      'infrastructure': 'Cloud Infrastructure Architecture',
      'code_generation': 'Code Architecture Overview',
      'deployment': 'Deployment Infrastructure',
      'monitoring': 'Monitoring & Observability Architecture'
    };
    return titleMap[stepId] || 'Architecture';
  };

  const handleNodeClick = (event, node) => {
    console.log('Architecture node clicked:', node.data);
  };

  // Generate architecture content from context - tech stack and components
  const { components, connections } = generateArchitectureContent(stepId, allGeneratedContent);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">{getTitle()}</h3>
      
      {/* Architecture Diagram - Automatically populated with generated content */}
      <ArchitectureDiagram 
        architectureType={getArchitectureType()}
        onNodeClick={handleNodeClick}
        generatedComponents={components}
        generatedConnections={connections}
      />
    </div>
  );
}

export default ArchitectureView;
