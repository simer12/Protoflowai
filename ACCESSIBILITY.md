# Accessibility (a11y) Guidelines

This document outlines accessibility standards and best practices for the ProtoFlow AI project.

## Overview

Accessibility (a11y) means making applications usable by everyone, including people with disabilities. This includes:
- Visual impairments (blindness, low vision, color blindness)
- Hearing impairments (deafness, hard of hearing)
- Motor impairments (mobility restrictions, tremors)
- Cognitive impairments (dyslexia, ADHD)
- Temporary impairments (broken arm, noisy environment)

## WCAG Compliance

We aim to meet **WCAG 2.1 Level AA** standards:
- **Level A**: Minimum accessibility
- **Level AA**: Enhanced accessibility (our target)
- **Level AAA**: Enhanced accessibility (highest)

## Key Principles: POUR

### 1. **Perceivable**
Users must be able to perceive the information through at least one sense.

✅ **Best Practices**:
- Provide text alternatives for images: `<img alt="Description" />`
- Use semantic color: Don't rely on color alone to convey meaning
- Ensure sufficient contrast (4.5:1 for normal text, 3:1 for large text)
- Make content scalable without loss

### 2. **Operable**
Users must be able to navigate and use all functionality.

✅ **Best Practices**:
- Keyboard navigation: All functions must work with keyboard (Tab, Enter, Arrow keys)
- Use semantic buttons: `<button>`, not `<div onClick>`
- Provide skip links: Allow skipping repetitive content
- Avoid keyboard traps: Users shouldn't get stuck
- Allow sufficient time: Don't auto-hide content too quickly
- Avoid seizure triggers: Don't flash content more than 3x/second

### 3. **Understandable**
Users must be able to understand the content and how to operate the interface.

✅ **Best Practices**:
- Clear language: Use simple, direct language
- Consistent navigation: Keep patterns predictable
- Helpful error messages: Explain what went wrong and how to fix it
- Descriptive labels: Form fields should be clearly labeled
- ARIA labels: Provide context for screen readers

### 4. **Robust**
Content must be compatible with assistive technologies.

✅ **Best Practices**:
- Valid HTML: Use proper semantic HTML
- ARIA attributes: Use when semantic HTML isn't sufficient
- Screen reader testing: Test with screen readers (NVDA, JAWS, VoiceOver)
- Device testing: Test on different devices and browsers

## Semantic HTML

Use semantic HTML elements instead of generic divs:

```html
<!-- ❌ Bad: Generic div -->
<div onClick={() => handleClick()}>Click me</div>

<!-- ✅ Good: Semantic button -->
<button onClick={() => handleClick()}>Click me</button>

<!-- ❌ Bad: Generic div for navigation -->
<div className="nav">
  <div onClick={() => navigate('/')}>Home</div>
</div>

<!-- ✅ Good: Semantic navigation -->
<nav>
  <button onClick={() => navigate('/')}>Home</button>
</nav>
```

Common semantic elements:
- `<header>`, `<main>`, `<footer>` - Page structure
- `<nav>` - Navigation areas
- `<article>`, `<section>` - Content grouping
- `<button>` - Clickable actions
- `<label>` - Form labels
- `<figure>` - Images with captions

## ARIA Attributes

ARIA (Accessible Rich Internet Applications) provides additional semantic information:

### Common ARIA Attributes

```html
<!-- aria-label: Label for interactive elements -->
<button aria-label="Close dialog">×</button>

<!-- aria-current: Mark current page in navigation -->
<nav>
  <a href="/home" aria-current="page">Home</a>
  <a href="/about">About</a>
</nav>

<!-- aria-disabled: Indicate disabled state -->
<button aria-disabled="true" disabled>Disabled Button</button>

<!-- aria-hidden: Hide from screen readers -->
<span aria-hidden="true">→</span>

<!-- aria-expanded: Indicate expandable content state -->
<button aria-expanded="false" aria-controls="menu">Menu</button>

<!-- aria-describedby: Link to description -->
<input type="password" aria-describedby="pwd-hint" />
<p id="pwd-hint">Must be 8+ characters</p>

<!-- aria-live: Announce dynamic changes -->
<div aria-live="polite" aria-atomic="true">
  Loading...
</div>
```

## Form Accessibility

```html
<!-- ✅ Good: Label associated with input -->
<label htmlFor="email">Email Address:</label>
<input id="email" type="email" required />

<!-- ✅ Good: Error messages linked to input -->
<input id="password" type="password" aria-describedby="pwd-error" />
<span id="pwd-error">Password must be 8+ characters</span>

<!-- ❌ Bad: Placeholder as substitute for label -->
<input placeholder="Email Address" />
```

## Color Contrast

Ensure sufficient contrast for readability:

```css
/* ✅ Good: High contrast (4.5:1 for normal text) */
color: #000000;
background-color: #FFFFFF; /* Contrast ratio: 21:1 */

/* ✅ Good: Sufficient contrast for large text (3:1) */
color: #424242;
background-color: #FFFFFF; /* Contrast ratio: 7:1 */

/* ❌ Bad: Low contrast */
color: #CCCCCC;
background-color: #FFFFFF; /* Contrast ratio: 1.6:1 */
```

Check contrast: https://www.tpgi.com/color-contrast-checker/

## Focus Indicators

Always provide visible focus indicators for keyboard navigation:

```css
/* ✅ Good: Visible focus ring */
button:focus {
  outline: 3px solid #4A90E2;
  outline-offset: 2px;
}

/* ❌ Bad: Removing focus */
button:focus {
  outline: none; /* Don't do this! */
}
```

## Screen Reader Testing

### Tools
- **NVDA** (Windows, free): https://www.nvaccess.org/
- **JAWS** (Windows, commercial): https://www.freedomscientific.com/
- **VoiceOver** (macOS/iOS, built-in): Cmd+F5
- **TalkBack** (Android, built-in)

### Testing Checklist
- [ ] All page sections have headings
- [ ] Images have alt text
- [ ] Form fields have labels
- [ ] Links have descriptive text
- [ ] Buttons are keyboard accessible
- [ ] Dynamic content is announced
- [ ] Error messages are clear
- [ ] Navigation is logical

## Component Examples

### Accessible Button
```jsx
<button
  onClick={handleClick}
  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-4 focus:outline-blue-400"
  aria-label="Clear form"
>
  Clear
</button>
```

### Accessible Form
```jsx
<form>
  <div>
    <label htmlFor="username">Username:</label>
    <input
      id="username"
      type="text"
      required
      aria-required="true"
      aria-describedby="username-hint"
    />
    <p id="username-hint">Your unique identifier</p>
  </div>
</form>
```

### Accessible Toast Notification
```jsx
<div
  role="alert"
  aria-live="polite"
  aria-atomic="true"
  className="fixed top-4 right-4 bg-green-500 text-white p-4 rounded"
>
  Success! Changes saved.
</div>
```

## Testing Tools

### Browser Extensions
- **axe DevTools**: Automated accessibility testing
- **WAVE**: Visual feedback about accessibility
- **Lighthouse**: Built into Chrome DevTools

### Automated Testing
```javascript
// Using jest-axe for automated accessibility testing
import { axe } from 'jest-axe';

it('should have no accessibility violations', async () => {
  const { container } = render(<MyComponent />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

## Common Issues & Fixes

| Issue | Impact | Fix |
|-------|--------|-----|
| Missing alt text | Images invisible to screen readers | Add `alt` attribute |
| Color-only indication | Color blind users can't understand | Use text + color |
| No focus indicator | Keyboard users lost | Add `:focus` styles |
| Form fields without labels | Screen readers can't identify fields | Use `<label>` |
| Divs used as buttons | Screen readers don't recognize interaction | Use `<button>` |
| Fixed font sizes | Users can't scale text | Use relative units (em, rem) |
| Autoplay content | Unexpected audio/video disturbs users | Provide controls |
| Inaccessible PDFs | Embedded PDFs exclude users | Provide HTML alternative |

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [WebAIM Articles](https://webaim.org/articles/)
- [A11y Project Checklist](https://www.a11yproject.com/checklist/)
- [Inclusive Components](https://inclusive-components.design/)

## In the Code: Sidebar Example

Our Sidebar component was updated to improve accessibility:

✅ Changes made:
- Changed `<div>` navigation to `<nav>` semantic element
- Changed step items from `<div>` to `<button>` elements
- Added ARIA labels for all buttons
- Added `aria-current="page"` for current step
- Added `aria-disabled` for inaccessible steps
- Improved focus styles with visible indicators
- Used `aria-hidden="true"` on decorative icons
- Added descriptive labels for status indicators

## Checklist for Accessibility

When creating new components:
- [ ] Use semantic HTML when possible
- [ ] All interactive elements are keyboard accessible
- [ ] Color is not the only method of conveying information
- [ ] Text has sufficient contrast (4.5:1 minimum)
- [ ] Focus indicators are visible
- [ ] Form fields have associated labels
- [ ] Images have alt text
- [ ] ARIA labels added where semantic HTML isn't sufficient
- [ ] Tested with at least one screen reader
- [ ] Works without JavaScript
- [ ] Error messages are clear and helpful

## Questions?

For accessibility questions or to report issues:
1. Check this guide first
2. Review WCAG 2.1 guidelines
3. Test with screen readers
4. Create an issue in the repository
