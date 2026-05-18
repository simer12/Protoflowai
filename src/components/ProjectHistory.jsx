import React, { useState, useEffect } from 'react';
import { projectService } from '../utils/projectService';
import { Trash2, Plus, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';

function ProjectHistory({ currentProjectId, onProjectSelect, onNewProject, onLogout, userName, refreshTrigger, isCollapsed, onToggleCollapse }) {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProjects();
  }, [refreshTrigger]);

  const loadProjects = async () => {
    try {
      setIsLoading(true);
      const data = await projectService.getProjects();
      setProjects(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProject = async (projectId, e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      await projectService.deleteProject(projectId);
      setProjects(projects.filter(p => p.id !== projectId));
      if (currentProjectId === projectId) {
        onNewProject();
      }
    } catch (err) {
      alert('Failed to delete project: ' + err.message);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div
      className="bg-gray-900 text-white flex flex-col flex-shrink-0 overflow-hidden shadow-lg transition-all duration-300"
      style={{ width: isCollapsed ? '56px' : '280px', minWidth: isCollapsed ? '56px' : '280px' }}
    >
      {/* Header */}
      <div className={`p-2 border-b border-gray-700 ${isCollapsed ? 'flex items-center justify-center' : ''}`}>
        {isCollapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="h-8 w-8 rounded-lg bg-gray-800 hover:bg-gray-700 text-white flex items-center justify-center"
            aria-label="Expand project history sidebar"
            title="Expand project history sidebar"
          >
            <ChevronRight size={16} />
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-xl font-bold truncate">ProtoFlow</h1>
              <p className="text-sm text-gray-400 mt-1 truncate">{userName}</p>
            </div>
            <button
              type="button"
              onClick={onToggleCollapse}
              className="h-8 w-8 rounded-lg bg-gray-800 hover:bg-gray-700 text-white flex items-center justify-center flex-shrink-0"
              aria-label="Collapse project history sidebar"
              title="Collapse project history sidebar"
            >
              <ChevronLeft size={16} />
            </button>
          </div>
        )}
      </div>

      {/* New Project Button */}
      <button
        onClick={onNewProject}
        className="mx-2 mt-2 py-2 px-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-1 font-semibold text-base"
        title="New project"
      >
        <Plus size={20} />
        {!isCollapsed && <span>New</span>}
      </button>

      {/* Projects List */}
      <div className={`flex-1 overflow-y-auto mt-4 ${isCollapsed ? 'px-1' : 'px-3'}`}>
        {isCollapsed ? (
          <div className="flex h-full items-center justify-center px-1">
            <p className="text-[10px] uppercase tracking-[0.18em] text-gray-500 text-center leading-tight rotate-180 [writing-mode:vertical-rl]">
              History
            </p>
          </div>
        ) : isLoading ? (
          <div className="text-center py-8">
            <p className="text-gray-400 text-base">Loading projects...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-400 text-base">{error}</p>
            <button
              onClick={loadProjects}
              className="mt-2 text-blue-400 hover:text-blue-300 text-base underline"
            >
              Retry
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400 text-base">No projects yet</p>
            <p className="text-gray-500 text-sm mt-2">Create your first project to get started</p>
          </div>
        ) : (
          <div className="space-y-2">
            {projects.map(project => (
              <div
                key={project.id}
                onClick={() => onProjectSelect(project)}
                className={`w-full text-left px-3 py-3 rounded-lg transition-all duration-200 group relative cursor-pointer ${
                  currentProjectId === project.id
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate text-base">{project.title}</p>
                    <p className="text-sm text-gray-500 mt-1">{formatDate(project.updated_at)}</p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteProject(project.id, e)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-red-600 rounded text-gray-400 hover:text-white"
                    title="Delete project"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer - Logout */}
      <div className={`border-t border-gray-700 ${isCollapsed ? 'p-2' : 'p-4'}`}>
        <button
          onClick={onLogout}
          className="w-full py-2 px-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-base"
          title="Logout"
        >
          <LogOut size={20} />
          {!isCollapsed && 'Logout'}
        </button>
      </div>
    </div>
  );
}

export default ProjectHistory;
