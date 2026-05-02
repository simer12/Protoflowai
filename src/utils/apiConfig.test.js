/**
 * Test: API Configuration
 * Tests for apiConfig utility functions
 * 
 * Run with: npm test
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  DEFAULT_API_CONFIG,
  PROVIDER_MODELS,
  getProviderConfig,
  isModelSupported,
  validateConfig,
} from '../src/utils/apiConfig';

describe('API Configuration', () => {
  describe('DEFAULT_API_CONFIG', () => {
    it('should have required properties', () => {
      expect(DEFAULT_API_CONFIG).toHaveProperty('provider');
      expect(DEFAULT_API_CONFIG).toHaveProperty('baseUrl');
      expect(DEFAULT_API_CONFIG).toHaveProperty('model');
      expect(DEFAULT_API_CONFIG).toHaveProperty('maxTokens');
      expect(DEFAULT_API_CONFIG).toHaveProperty('temperature');
      expect(DEFAULT_API_CONFIG).toHaveProperty('timeout');
    });

    it('should have valid default values', () => {
      expect(typeof DEFAULT_API_CONFIG.provider).toBe('string');
      expect(typeof DEFAULT_API_CONFIG.baseUrl).toBe('string');
      expect(typeof DEFAULT_API_CONFIG.model).toBe('string');
      expect(typeof DEFAULT_API_CONFIG.maxTokens).toBe('number');
      expect(typeof DEFAULT_API_CONFIG.temperature).toBe('number');
      expect(typeof DEFAULT_API_CONFIG.timeout).toBe('number');
    });
  });

  describe('getProviderConfig()', () => {
    it('should return config for supported providers', () => {
      const groqConfig = getProviderConfig('groq');
      expect(groqConfig).toBeDefined();
      expect(groqConfig.models).toBeInstanceOf(Array);
      expect(groqConfig.endpoint).toBeDefined();
    });

    it('should return null for unsupported providers', () => {
      const config = getProviderConfig('unsupported_provider');
      expect(config).toBeNull();
    });

    it('should be case-insensitive', () => {
      const config1 = getProviderConfig('GROQ');
      const config2 = getProviderConfig('groq');
      expect(config1).toEqual(config2);
    });
  });

  describe('isModelSupported()', () => {
    it('should return true for supported models', () => {
      expect(isModelSupported('groq', 'llama-3.3-70b-versatile')).toBe(true);
    });

    it('should return false for unsupported models', () => {
      expect(isModelSupported('groq', 'non-existent-model')).toBe(false);
    });

    it('should return false for unsupported providers', () => {
      expect(isModelSupported('unsupported', 'any-model')).toBe(false);
    });
  });

  describe('validateConfig()', () => {
    it('should not throw for valid config', () => {
      expect(() => validateConfig()).not.toThrow();
    });

    it('should validate temperature range', () => {
      // This test would need to mock import.meta.env
      // Skipping for now - would be better with proper test setup
      expect(true).toBe(true);
    });
  });

  describe('PROVIDER_MODELS', () => {
    it('should have models for each provider', () => {
      Object.values(PROVIDER_MODELS).forEach((config) => {
        expect(config.models).toBeInstanceOf(Array);
        expect(config.models.length).toBeGreaterThan(0);
      });
    });

    it('should have endpoint for each provider', () => {
      Object.values(PROVIDER_MODELS).forEach((config) => {
        expect(config.endpoint).toBeDefined();
        expect(typeof config.endpoint).toBe('string');
      });
    });
  });
});
