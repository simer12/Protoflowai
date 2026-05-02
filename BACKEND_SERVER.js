/**
 * BACKEND API SERVER EXAMPLE
 * 
 * This is a reference implementation for the secure API proxy backend.
 * Deploy this separately from the frontend to keep API keys secure.
 * 
 * Setup:
 * 1. Create a new Node.js project
 * 2. Install: npm install express cors dotenv axios
 * 3. Create .env with GROQ_API_KEY=your_key_here
 * 4. Run: node server.js
 * 5. Update frontend VITE_API_ENDPOINT to point to this server
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3001;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = 'llama-3.3-70b-versatile';

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Rate limiting (simple in-memory implementation)
const requestCounts = new Map();

function checkRateLimit(clientId, limit = 10, windowMs = 60000) {
  const now = Date.now();
  const key = clientId;
  
  if (!requestCounts.has(key)) {
    requestCounts.set(key, []);
  }
  
  const requests = requestCounts.get(key);
  const recentRequests = requests.filter(time => now - time < windowMs);
  
  if (recentRequests.length >= limit) {
    return false;
  }
  
  recentRequests.push(now);
  requestCounts.set(key, recentRequests);
  return true;
}

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * Generate content endpoint
 */
app.post('/api/generate', async (req, res) => {
  try {
    const clientId = req.ip;
    
    // Rate limiting
    if (!checkRateLimit(clientId, 20, 60000)) {
      return res.status(429).json({ 
        error: 'Too many requests. Please wait before trying again.' 
      });
    }

    const { prompt, stepLabel } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!GROQ_API_KEY) {
      console.error('GROQ_API_KEY not configured');
      return res.status(500).json({ 
        error: 'Server configuration error. Please contact support.' 
      });
    }

    // Call Groq API
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: GROQ_MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are an expert software developer and architect.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2048,
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    let content = response.data.choices[0].message.content;

    // Clean up code blocks if needed
    if (stepLabel === 'Code Generation') {
      content = content.replace(/^```html\s*/i, '').replace(/\s*```$/i, '');
      content = content.replace(/^```\s*/i, '').replace(/\s*```$/i, '');
    }

    res.json({ content });
  } catch (error) {
    console.error('Generation error:', error.message);
    
    if (error.response?.status === 401) {
      return res.status(401).json({ error: 'API authentication failed' });
    }
    
    res.status(500).json({ 
      error: 'Failed to generate content. Please try again.' 
    });
  }
});

/**
 * Chat endpoint
 */
app.post('/api/chat', async (req, res) => {
  try {
    const clientId = req.ip;

    // Rate limiting
    if (!checkRateLimit(clientId, 30, 60000)) {
      return res.status(429).json({ 
        error: 'Too many requests. Please wait before trying again.' 
      });
    }

    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!GROQ_API_KEY) {
      return res.status(500).json({ 
        error: 'Server configuration error. Please contact support.' 
      });
    }

    // Build context string
    let contextString = '';
    if (context?.projectPrompt) {
      contextString += `Project: ${context.projectPrompt}\n\n`;
    }
    if (context?.currentStep) {
      contextString += `Current Step: ${context.currentStep}\n\n`;
    }

    // Call Groq API for chat
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: GROQ_MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant for software development projects.',
          },
          {
            role: 'user',
            content: contextString + message,
          },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const response_text = response.data.choices[0].message.content;

    res.json({ response: response_text });
  } catch (error) {
    console.error('Chat error:', error.message);
    
    if (error.response?.status === 401) {
      return res.status(401).json({ error: 'API authentication failed' });
    }

    res.status(500).json({ 
      error: 'Failed to generate response. Please try again.' 
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
  console.log('Make sure GROQ_API_KEY is set in .env');
});
