/**
 * Projects Service
 * Handles all project-related API calls
 */

import { authService } from './authService';

const API_URL = import.meta.env.VITE_API_ENDPOINT || 'http://localhost:3009';

export const projectService = {
  // Get all user projects
  getProjects: async () => {
    const response = await fetch(`${API_URL}/api/projects`, {
      method: 'GET',
      headers: authService.getAuthHeader(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to fetch projects');
    return data;
  },

  // Create new project
  createProject: async (title, description, apiKey = '') => {
    const response = await fetch(`${API_URL}/api/projects`, {
      method: 'POST',
      headers: authService.getAuthHeader(),
      body: JSON.stringify({ title, description, apiKey }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to create project');
    return data;
  },

  // Get specific project
  getProject: async (projectId) => {
    const response = await fetch(`${API_URL}/api/projects/${projectId}`, {
      method: 'GET',
      headers: authService.getAuthHeader(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to fetch project');
    return data;
  },

  // Update project
  updateProject: async (projectId, updates) => {
    const response = await fetch(`${API_URL}/api/projects/${projectId}`, {
      method: 'PUT',
      headers: authService.getAuthHeader(),
      body: JSON.stringify(updates),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to update project');
    return data;
  },

  // Delete project
  deleteProject: async (projectId) => {
    const response = await fetch(`${API_URL}/api/projects/${projectId}`, {
      method: 'DELETE',
      headers: authService.getAuthHeader(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to delete project');
    return data;
  },

  // Save project step
  saveProjectStep: async (projectId, stepId, content, approved) => {
    const response = await fetch(`${API_URL}/api/projects/${projectId}/steps/${stepId}`, {
      method: 'POST',
      headers: authService.getAuthHeader(),
      body: JSON.stringify({ content, approved, feedback: '' }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to save step');
    return data;
  },
};
