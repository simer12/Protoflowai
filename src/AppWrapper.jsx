import React, { useState, useEffect } from 'react';
import { authService } from './utils/authService';
import Login from './components/Login';
import Signup from './components/Signup';
import ProjectHistory from './components/ProjectHistory';
import App from './App';

const getInitialSidebarState = (storageKey, defaultValue = false) => {
  try {
    return window.localStorage.getItem(storageKey) === 'true';
  } catch {
    return defaultValue;
  }
};

function AppWrapper() {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    user: null,
    currentPage: 'login', // 'login', 'signup', or 'app'
    currentProjectId: null,
    currentProjectSnapshot: null,
  });
  const [isInitializing, setIsInitializing] = useState(true);
  const [refreshProjectsList, setRefreshProjectsList] = useState(0);
  const [isProjectHistoryCollapsed, setIsProjectHistoryCollapsed] = useState(() =>
    getInitialSidebarState('protoflow_project_history_collapsed')
  );

  useEffect(() => {
    try {
      window.localStorage.setItem('protoflow_project_history_collapsed', String(isProjectHistoryCollapsed));
    } catch {
      // Ignore storage failures and keep the UI usable.
    }
  }, [isProjectHistoryCollapsed]);

  useEffect(() => {
    // Check if user is already authenticated
    const token = authService.getToken();
    const user = authService.getUser();
    if (token && user) {
      setAuthState(prev => ({
        ...prev,
        isAuthenticated: true,
        user: user,
        currentPage: 'app',
      }));
    }
    setIsInitializing(false);
  }, []);

  const handleLoginSuccess = (user) => {
    setAuthState({
      isAuthenticated: true,
      user,
      currentPage: 'app',
      currentProjectId: null,
      currentProjectSnapshot: null,
    });
  };

  const handleSignupSuccess = (user) => {
    setAuthState({
      isAuthenticated: true,
      user,
      currentPage: 'app',
      currentProjectId: null,
      currentProjectSnapshot: null,
    });
  };

  const handleLogout = () => {
    authService.logout();
    setAuthState({
      isAuthenticated: false,
      user: null,
      currentPage: 'login',
      currentProjectId: null,
      currentProjectSnapshot: null,
    });
  };

  const handleNewProject = () => {
    setAuthState(prev => ({
      ...prev,
      currentProjectId: null,
      currentProjectSnapshot: null,
    }));
    // Trigger refresh of projects list in ProjectHistory
    setRefreshProjectsList(prev => prev + 1);
  };

  const handleProjectSelect = (project) => {
    setAuthState(prev => ({
      ...prev,
      currentProjectId: project.id,
      currentProjectSnapshot: project,
    }));
  };

  const handleToggleProjectHistory = () => {
    setIsProjectHistoryCollapsed(prev => !prev);
  };

  const triggerProjectsRefresh = () => {
    setRefreshProjectsList(prev => prev + 1);
  };

  const handleSwitchToSignup = () => {
    setAuthState(prev => ({
      ...prev,
      currentPage: 'signup',
    }));
  };

  const handleSwitchToLogin = () => {
    setAuthState(prev => ({
      ...prev,
      currentPage: 'login',
    }));
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-2xl font-bold">ProtoFlow AI</p>
          <p className="text-blue-100 mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login page
  if (!authState.isAuthenticated && authState.currentPage === 'login') {
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onSwitchToSignup={handleSwitchToSignup}
      />
    );
  }

  // Show signup page
  if (!authState.isAuthenticated && authState.currentPage === 'signup') {
    return (
      <Signup
        onSignupSuccess={handleSignupSuccess}
        onSwitchToLogin={handleSwitchToLogin}
      />
    );
  }

  // Show app with project history sidebar
  if (authState.isAuthenticated) {
    return (
      <div className="flex h-full w-full">
        <ProjectHistory
          currentProjectId={authState.currentProjectId}
          onProjectSelect={handleProjectSelect}
          onNewProject={handleNewProject}
          onLogout={handleLogout}
          userName={authState.user?.username || 'User'}
          refreshTrigger={refreshProjectsList}
          isCollapsed={isProjectHistoryCollapsed}
          onToggleCollapse={handleToggleProjectHistory}
        />
        <div className="flex-1 overflow-hidden">
          <App
            currentProjectId={authState.currentProjectId}
            selectedProjectSnapshot={authState.currentProjectSnapshot}
            userName={authState.user?.username}
            onProjectsRefresh={triggerProjectsRefresh}
            onProjectUnavailable={handleNewProject}
          />
        </div>
      </div>
    );
  }

  return null;
}

export default AppWrapper;
