import { FileText, Layers, BarChart3, Lightbulb } from 'lucide-react';

/**
 * View configuration for each SDLC step
 * Determines which views (content, wireframe, architecture, mindmap) are available
 */
const VIEW_CONFIG = {
  'api_input': {
    views: [{ id: 'content', label: 'Content', icon: FileText }]
  },
  'requirements': {
    views: [
      { id: 'content', label: 'Content', icon: FileText },
      { id: 'mindmap', label: 'Stakeholder Map', icon: Lightbulb }
    ]
  },
  'user_stories': {
    views: [
      { id: 'content', label: 'Content', icon: FileText },
      { id: 'mindmap', label: 'User Journey Map', icon: Lightbulb }
    ]
  },
  'design_docs': {
    views: [
      { id: 'content', label: 'Content', icon: FileText },
      { id: 'wireframe', label: 'Wireframes', icon: Layers },
      { id: 'architecture', label: 'System Architecture', icon: BarChart3 },
      { id: 'mindmap', label: 'Design Thinking', icon: Lightbulb }
    ]
  },
  'infrastructure': {
    views: [
      { id: 'content', label: 'Content', icon: FileText },
      { id: 'architecture', label: 'Cloud Architecture', icon: BarChart3 },
      { id: 'mindmap', label: 'DevOps Pipeline', icon: Lightbulb }
    ]
  },
  'code_generation': {
    views: [
      { id: 'content', label: 'Content', icon: FileText },
      { id: 'architecture', label: 'Code Architecture', icon: BarChart3 }
    ]
  },
  'security_review': {
    views: [
      { id: 'content', label: 'Content', icon: FileText }
    ]
  },
  'code_review': {
    views: [{ id: 'content', label: 'Content', icon: FileText }]
  },
  'deployment': {
    views: [
      { id: 'content', label: 'Content', icon: FileText },
      { id: 'architecture', label: 'Deployment Flow', icon: BarChart3 }
    ]
  },
  'documentation': {
    views: [
      { id: 'content', label: 'Content', icon: FileText },
      { id: 'architecture', label: 'Doc Structure', icon: BarChart3 }
    ]
  },
  'monitoring': {
    views: [
      { id: 'content', label: 'Content', icon: FileText },
      { id: 'architecture', label: 'Monitoring Stack', icon: BarChart3 }
    ]
  }
};

/**
 * Get available views for a given step
 * @param {string} stepId - The ID of the SDLC step
 * @returns {Array} Array of view objects with id, label, and icon
 */
export const getAvailableViews = (stepId) => {
  return VIEW_CONFIG[stepId]?.views || [{ id: 'content', label: 'Content', icon: FileText }];
};
