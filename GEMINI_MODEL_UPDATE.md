# 🔄 Gemini API Model Update Guide

## What Changed?

Your project was using an **old, deprecated Gemini model** from 6 months ago:
- **Old Model**: `gemini-2.5-flash-preview-05-20` (May 2024) ❌ **DEPRECATED**
- **New Model**: `gemini-2.5-flash` (Stable, April 2026) ✅ **CURRENT**

**This update fixes API compatibility issues** that would cause errors like:
- `400 Bad Request - Model not found`
- API returning error responses
- Service refusing requests

---

## How to Update Models in the Future

### Option 1: Quick Update (Easy)
Edit `src/utils/aiConfig.js` and change this line:

```javascript
model: GEMINI_MODELS.GEMINI_2_5_FLASH,  // Change to a different model
```

Available models:
```javascript
GEMINI_MODELS.GEMINI_2_5_FLASH          // Fast, recommended ✅
GEMINI_MODELS.GEMINI_2_5_PRO            // Advanced reasoning
GEMINI_MODELS.GEMINI_2_5_FLASH_LITE     // Budget-friendly
GEMINI_MODELS.GEMINI_3_1_FLASH_LITE_PREVIEW   // Preview (latest)
```

### Option 2: Use Different Models for Different Tasks
Edit `src/utils/aiConfig.js`:

```javascript
export const aiConfig = {
  // Default for general content
  model: GEMINI_MODELS.GEMINI_2_5_FLASH,
  
  // Use specific models based on task:
  models: {
    default: GEMINI_MODELS.GEMINI_2_5_FLASH,
    fastBudget: GEMINI_MODELS.GEMINI_2_5_FLASH_LITE,  // Use for fast tasks
    advanced: GEMINI_MODELS.GEMINI_2_5_PRO,           // Use for complex reasoning
  }
};
```

Then in code, call with different model:
```javascript
const advancedUrl = aiConfig.getApiUrl(apiKey, aiConfig.models.advanced);
```

---

## Available Models (April 2026)

### Production (Stable) ✅

| Model | Speed | Cost | Best For |
|-------|-------|------|----------|
| **gemini-2.5-flash** | ⚡ Fast | $ Medium | **General use (recommended)** |
| **gemini-2.5-flash-lite** | ⚡⚡ Fastest | $$ Cheap | Budget-conscious, fast responses |
| **gemini-2.5-pro** | Slower | $$$$ Expensive | Complex reasoning, coding |

### Preview (Newer, May Changes) ⚠️

| Model | Status | Notes |
|-------|--------|-------|
| **gemini-3.1-flash-lite-preview** | New | Faster than 2.5 |
| **gemini-3.1-pro-preview** | New | Advanced reasoning |

---

## Latest Model Information

**Last Updated**: April 7, 2026

For the **latest available models**, check:
- 📖 [Google AI Models Docs](https://ai.google.dev/models)
- 🔍 [Gemini API Docs](https://ai.google.dev/gemini-api/docs)

---

## Why This Matters

### Before (Old Setup) ❌
```javascript
const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
// ❌ Hardcoded old model
// ❌ If model is deprecated, entire app breaks
// ❌ Can't change models without editing multiple files
```

### After (New Setup) ✅
```javascript
// src/utils/aiConfig.js
model: GEMINI_MODELS.GEMINI_2_5_FLASH,

// src/utils/api.js
const apiUrl = aiConfig.getApiUrl(apiKey);
// ✅ Centralized configuration
// ✅ Easy to change model in one place
// ✅ Tracks deprecations in comments
// ✅ Clear changelog of what models are available
```

---

## Troubleshooting

### If You Get API Errors:

1. **Check the model exists**
   ```javascript
   // In aiConfig.js, verify model is in GEMINI_MODELS
   ```

2. **Check your API key is valid**
   - Get a new one at [Google AI Studio](https://aistudio.google.com/apikey)

3. **Check Google's API status**
   - Visit https://ai.google.dev/models
   - Verify the model you're using is still available

4. **Check rate limits**
   - Some models have different rate limits
   - Try `GEMINI_2_5_FLASH_LITE` if you hit limits

---

## What Happens Next?

- **Every 6 months**: Check if new models are available
- **When deprecations announced**: Update `aiConfig.js` ASAP
- **For upgrades**: Just change one line in `aiConfig.js`

No more emergency code updates! 🎉

---

## Related Files
- **Config**: `src/utils/aiConfig.js` - Model configuration
- **API Implementation**: `src/utils/api.js` - Uses the configuration
- **Official Docs**: https://ai.google.dev/models
