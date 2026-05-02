# Testing Guide

## Overview

This project uses **Vitest** for unit and component testing, with **React Testing Library** for component tests.

## Setup

Tests are automatically configured. No additional setup needed beyond the development dependencies.

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode (re-runs on file changes)
```bash
npm run test:watch
```

### Run tests with coverage report
```bash
npm run test:coverage
```

### Run specific test file
```bash
npm test src/utils/apiConfig.test.js
```

## Test Structure

Tests follow the naming convention:
- **Unit tests**: `filename.test.js` or `filename.spec.js`
- **Location**: Same directory as the file being tested

Example structure:
```
src/
  utils/
    apiConfig.js
    apiConfig.test.js    ← Tests for apiConfig.js
  components/
    ui/
      Toast.jsx
      Toast.test.js      ← Tests for Toast component
```

## Writing Tests

### Basic Test Template
```javascript
import { describe, it, expect } from 'vitest';

describe('Feature Name', () => {
  it('should do something', () => {
    // Arrange
    const input = 'test';
    
    // Act
    const result = myFunction(input);
    
    // Assert
    expect(result).toBe('expected');
  });
});
```

### Testing Components
```javascript
import React from 'react';
import { render, screen } from '@testing-library/react';
import MyComponent from './MyComponent';

describe('MyComponent', () => {
  it('should render', () => {
    render(<MyComponent />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });
});
```

### Testing Async Functions
```javascript
import { describe, it, expect, vi } from 'vitest';

describe('Async Function', () => {
  it('should handle async operations', async () => {
    const result = await myAsyncFunction();
    expect(result).toBeDefined();
  });
});
```

## Common Assertions

```javascript
// Equality
expect(value).toBe(expected);
expect(value).toEqual(expected);
expect(value).not.toBe(expected);

// Truthiness
expect(value).toBeTruthy();
expect(value).toBeFalsy();

// Comparisons
expect(value).toBeGreaterThan(2);
expect(value).toBeLessThan(5);

// Strings
expect(text).toContain('substring');
expect(text).toMatch(/regex/);

// Arrays
expect(array).toContain(item);
expect(array).toHaveLength(3);

// Functions
expect(mockFn).toHaveBeenCalled();
expect(mockFn).toHaveBeenCalledWith(arg);
```

## Mocking

### Mock Functions
```javascript
import { vi } from 'vitest';

const mockFn = vi.fn();
const mockFn = vi.fn(() => 'return value');
const mockFn = vi.fn().mockResolvedValue('resolved value');
```

### Mock Modules
```javascript
vi.mock('./module', () => ({
  myFunction: vi.fn(() => 'mocked result'),
}));
```

## Current Test Coverage

- ✅ `apiConfig.js` - Utility tests for API configuration
- ✅ `Toast.jsx` - Component tests for Toast UI
- ⏳ More tests to be added

## Best Practices

1. **Test behavior, not implementation**: Test what the code does, not how it does it
2. **Keep tests focused**: Each test should test one thing
3. **Use descriptive names**: Test names should clearly describe what's being tested
4. **Avoid test interdependencies**: Tests should be independent and can run in any order
5. **Use AAA pattern**: Arrange, Act, Assert
6. **Mock external dependencies**: Network calls, timers, etc.
7. **Maintain test coverage**: Aim for >80% coverage on critical code

## Debugging Tests

### Run tests with debug output
```bash
npm test -- --reporter=verbose
```

### Debug specific test
```bash
node --inspect-brk node_modules/.bin/vitest run src/utils/apiConfig.test.js
```

### Add console logs in tests
Tests can include `console.log()` for debugging. Output appears when test fails.

## Continuous Integration

Tests should run automatically in CI/CD pipeline. Ensure all tests pass before merging to main branch.

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## Adding More Tests

To improve test coverage, prioritize:
1. **Critical utility functions** - API calls, data processing
2. **Core components** - Those used in main workflow
3. **State management** - Context and hooks
4. **Error handling** - Edge cases and error boundaries

Create test files and run `npm test` to validate.
