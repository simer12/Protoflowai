/**
 * Component Index
 * Central export point for all components organized by feature
 */

// Core Components
export { default as ApiInput } from './ApiInput';
export { default as SdlcStep } from './SdlcStep';
export { default as EnhancedSdlcStep } from './EnhancedSdlcStep';
export { default as CodeGenerationStep } from './CodeGenerationStep';
export { default as Completion } from './Completion';
export { default as DiagramShowcase } from './DiagramShowcase';
export { default as InteractiveDemo } from './InteractiveDemo';
export { default as SimpleArchitectureTest } from './SimpleArchitectureTest';
export { default as ErrorBoundary } from './ErrorBoundary';
export { default as FlowEdge } from './FlowEdge';
export { default as FlowInfoPanel } from './FlowInfoPanel';

// Layout Components
export { Sidebar, Controls } from './layout';

// Editor Components
export { AdvancedCodeEditor } from './editors';

// Visualization Components
export { WorkingMindMap, WireframeCanvas, ArchitectureDiagram } from './visualizations';

// UI Components
export { Toast, Loader, Balloons } from './ui';

// Chat Components
export { ChatbotAssistant, ChatbotToggle } from './chat';

// Presentation Components
export { PresentationMode, PresentationStep, PresentationControls } from './presentation';

// Views (re-exported, but not used by main App directly)
// export * from './views';
