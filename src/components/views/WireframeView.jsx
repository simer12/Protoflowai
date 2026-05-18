import React from 'react';
import { WireframeCanvas } from '../visualizations';
import { generateWireframeContent } from '../../utils/diagramContentGenerator';

/**
 * WireframeView
 * Renders dynamically generated wireframes
 * Populated with screens and sections extracted from user stories and requirements
 */
function WireframeView({ stepId, context, allGeneratedContent = {} }) {
  const handleSave = payload => {
    try {
      window.localStorage.setItem('protoflow-wireframe:last-saved', JSON.stringify(payload));
    } catch (error) {
      console.warn('Unable to persist wireframe payload:', error);
    }

    console.log('Wireframe saved:', payload);
  };

  // Generate wireframe content from context - screens and UI sections
  const screens = generateWireframeContent(stepId, allGeneratedContent);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">Interactive Wireframe Designer</h3>
      
      {/* Wireframe Canvas - Automatically populated with generated screens */}
      <WireframeCanvas 
        projectType="web"
        onSave={handleSave}
        generatedScreens={screens}
      />
    </div>
  );
}

export default WireframeView;