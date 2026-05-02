/**
 * Test: Toast Component
 * Tests for the Toast UI component
 * 
 * Run with: npm test
 */

import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import Toast from '../src/components/ui/Toast';

describe('Toast Component', () => {
  it('should render with message and type', () => {
    const onClose = vi.fn();
    render(
      <Toast 
        message="Test message" 
        type="success" 
        onClose={onClose}
      />
    );
    
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  it('should display correct icon for error type', () => {
    const onClose = vi.fn();
    render(
      <Toast 
        message="Error message" 
        type="error" 
        onClose={onClose}
      />
    );
    
    expect(screen.getByText(/⚠️/)).toBeInTheDocument();
  });

  it('should display correct icon for success type', () => {
    const onClose = vi.fn();
    render(
      <Toast 
        message="Success message" 
        type="success" 
        onClose={onClose}
      />
    );
    
    expect(screen.getByText(/✅/)).toBeInTheDocument();
  });

  it('should display correct icon for info type', () => {
    const onClose = vi.fn();
    render(
      <Toast 
        message="Info message" 
        type="info" 
        onClose={onClose}
      />
    );
    
    expect(screen.getByText(/ℹ️/)).toBeInTheDocument();
  });

  it('should call onClose after timeout', async () => {
    const onClose = vi.fn();
    vi.useFakeTimers();
    
    render(
      <Toast 
        message="Test message" 
        type="error" 
        onClose={onClose}
      />
    );
    
    // Advance timers by 3 seconds
    vi.advanceTimersByTime(3000);
    
    // onClose should have been called
    expect(onClose).toHaveBeenCalled();
    
    vi.useRealTimers();
  });

  it('should call onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(
      <Toast 
        message="Test message" 
        type="error" 
        onClose={onClose}
      />
    );
    
    const closeButton = screen.getByRole('button');
    closeButton.click();
    
    expect(onClose).toHaveBeenCalled();
  });

  it('should have correct styling classes', () => {
    const onClose = vi.fn();
    const { container } = render(
      <Toast 
        message="Test message" 
        type="success" 
        onClose={onClose}
      />
    );
    
    const toastElement = container.querySelector('.fixed');
    expect(toastElement).toHaveClass('bg-green-500');
  });
});
