import React from 'react';

/**
 * ViewTabs
 * Renders tabs for switching between different views
 */
function ViewTabs({ availableViews, activeView, onViewChange }) {
  if (availableViews.length <= 1) {
    return null;
  }

  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-2 p-1 bg-gray-100 rounded-lg">
        {availableViews.map(view => {
          const Icon = view.icon;
          return (
            <button
              key={view.id}
              onClick={() => onViewChange(view.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === view.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
              aria-selected={activeView === view.id}
              role="tab"
            >
              <Icon size={16} />
              {view.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ViewTabs;
