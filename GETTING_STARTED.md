# Getting Started with Improvements

This guide helps you get started with the code quality improvements.

## What Changed?

The project has been improved in 10 key areas:
1. **Security** - API key handling made secure
2. **Code Organization** - Components reorganized by feature
3. **Type Safety** - PropTypes validation added
4. **Error Handling** - Error boundaries implemented
5. **State Management** - Context API set up
6. **Testing** - Test framework configured
7. **Accessibility** - WCAG compliance improved
8. **Documentation** - JSDoc and guides added
9. **Configuration** - Flexible API setup
10. **Code Quality** - Overall improvements across the board

## Quick Start (5 minutes)

### 1. Update Imports
Replace old imports with the new centralized exports:

**Before:**
```javascript
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
```

**After:**
```javascript
import { Sidebar, Toast } from './components';
```

### 2. Run Tests
```bash
npm test
```

### 3. Check Accessibility
- Press Tab to navigate the app keyboard-style
- Use VoiceOver (macOS: Cmd+F5) to test screen reader

## Important Files to Read

1. **IMPROVEMENTS_SUMMARY.md** - What was changed and why
2. **TESTING.md** - How to write and run tests
3. **ACCESSIBILITY.md** - How to make components accessible
4. **`.env.example`** - Environment configuration options

## Next: Implement Secure Backend

The most important improvement is moving API calls to a secure backend.

### Step 1: Create Backend Project
```bash
# Create backend directory
mkdir sdlc-backend
cd sdlc-backend

# Initialize Node.js project
npm init -y

# Install dependencies
npm install express cors dotenv axios
```

### Step 2: Copy Backend Server
Copy the code from `BACKEND_SERVER.js` in your project root to your backend:
```bash
cp BACKEND_SERVER.js ../sdlc-backend/server.js
```

### Step 3: Set Up Environment
Create `.env` file in backend:
```
PORT=3001
GROQ_API_KEY=your_actual_api_key_here
FRONTEND_URL=http://localhost:5173
```

### Step 4: Run Backend
```bash
node server.js
```

### Step 5: Update Frontend
Update frontend `.env` to:
```
VITE_API_ENDPOINT=http://localhost:3001/api
VITE_ENVIRONMENT=development
```

### Step 6: Restart Frontend
The frontend should now use the secure backend!

## Common Tasks

### Add PropTypes to a Component
```javascript
import PropTypes from 'prop-types';

function MyComponent({ title, onClose, items }) {
  // Component code...
}

MyComponent.propTypes = {
  title: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  items: PropTypes.arrayOf(PropTypes.object),
};

MyComponent.defaultProps = {
  items: [],
};

export default MyComponent;
```

### Use the SDLC Context
```javascript
import { useSDLC } from '@/hooks/useSDLC';

function MyComponent() {
  const { 
    projectPrompt, 
    setProjectPrompt,
    currentStep,
    setCurrentStep 
  } = useSDLC();
  
  return (
    // Component JSX
  );
}
```

### Write a Test
```javascript
import { describe, it, expect } from 'vitest';
import MyFunction from './myFunction';

describe('MyFunction', () => {
  it('should do something', () => {
    const result = MyFunction('input');
    expect(result).toBe('expected output');
  });
});
```

### Make a Component Accessible
```javascript
// ✅ Good
<nav aria-label="Main navigation">
  <button 
    onClick={handleClick}
    aria-label="Open menu"
    aria-expanded={isOpen}
  >
    Menu
  </button>
</nav>

// ❌ Bad
<div className="nav" onClick={handleClick}>Menu</div>
```

## Troubleshooting

### Tests Won't Run
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm test
```

### Components Not Found
Make sure you're using the centralized imports:
```javascript
// ✅ Correct
import { Sidebar } from './components';

// ❌ Wrong
import Sidebar from './components/Sidebar'; // May not work with new structure
```

### Backend API Not Responding
1. Check backend is running: `node server.js`
2. Check backend port: Should be 3001
3. Check frontend `.env`: `VITE_API_ENDPOINT=http://localhost:3001/api`
4. Check GROQ_API_KEY in backend `.env`

### Accessibility Errors
- Use axe DevTools Chrome extension for detailed reports
- Test with keyboard: Tab through the interface
- Test with screen reader: VoiceOver (macOS) or NVDA (Windows)

## File Structure (New)

```
project/
├── src/
│   ├── components/
│   │   ├── layout/          ← Navigation components
│   │   ├── editors/         ← Code editors
│   │   ├── visualizations/  ← Diagrams, wireframes
│   │   ├── ui/              ← Reusable UI elements
│   │   ├── chat/            ← Chat components
│   │   ├── presentation/    ← Presentation mode
│   │   └── index.js         ← Central exports
│   ├── context/             ← State management
│   ├── hooks/               ← Custom hooks
│   ├── utils/               ← Utilities
│   └── App.jsx
├── IMPROVEMENTS_SUMMARY.md  ← What changed
├── TESTING.md               ← Testing guide
├── ACCESSIBILITY.md         ← a11y guide
├── BACKEND_SERVER.js        ← Reference backend
└── .env.example            ← Env template
```

## Development Workflow

### Daily Development
```bash
# 1. Start frontend dev server
npm run dev

# 2. In another terminal, start backend
cd sdlc-backend
node server.js

# 3. Run tests in another terminal
npm test

# 4. Open browser to http://localhost:5173
```

### Before Committing
```bash
# 1. Run tests
npm test

# 2. Lint check
npm run lint

# 3. Build check
npm run build

# 4. Verify .env is NOT committed
git status  # Should NOT show .env files
```

## Next Week: Migrate State

After backend is working, migrate App.jsx to use SDLCContext:

```javascript
// Wrap app with provider
import { SDLCProvider } from './context/SDLCContext';

export default function RootApp() {
  return (
    <SDLCProvider>
      <App />
    </SDLCProvider>
  );
}
```

Then components can use:
```javascript
const { projectPrompt, setProjectPrompt } = useSDLC();
```

This removes ~40 useState hooks from App.jsx!

## Additional Resources

- [React Context API](https://react.dev/reference/react/useContext)
- [Testing Library](https://testing-library.com/)
- [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/)
- [Express.js](https://expressjs.com/)

## Questions?

1. Check the relevant guide file (TESTING.md, ACCESSIBILITY.md, etc.)
2. Look at example files (Toast.test.js, Sidebar.jsx)
3. Review the JSDoc comments in source code
4. Create an issue in the repository

---

**You're ready to go!** Start with the backend setup, then expand test coverage, then complete the state migration.
