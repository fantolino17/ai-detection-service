/**
 * Backend Proxy Server for AI Writing Detector Extension
 *
 * This server acts as a secure proxy between the Chrome extension and the Anthropic API.
 * It keeps the API key secure on the server side, preventing exposure in client code.
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  methods: ['POST', 'GET'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    apiKeyConfigured: !!ANTHROPIC_API_KEY
  });
});

// Main analysis endpoint - proxies requests to Anthropic API
app.post('/api/analyze', async (req, res) => {
  try {
    // Validate API key is configured
    if (!ANTHROPIC_API_KEY) {
      return res.status(500).json({
        error: 'API key not configured on server'
      });
    }

    // Validate request body
    const { model, max_tokens, messages, tools } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: 'Invalid request: messages array is required'
      });
    }

    // Build request to Anthropic API
    const anthropicRequest = {
      model: model || 'claude-sonnet-4-20250514',
      max_tokens: max_tokens || 2000,
      messages
    };

    // Add tools if provided (for web search)
    if (tools && Array.isArray(tools)) {
      anthropicRequest.tools = tools;
    }

    // Make request to Anthropic API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
        'x-api-key': ANTHROPIC_API_KEY
      },
      body: JSON.stringify(anthropicRequest)
    });

    // Handle API errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Anthropic API error:', response.status, errorData);

      return res.status(response.status).json({
        error: errorData.error?.message || 'API request failed',
        status: response.status
      });
    }

    // Forward successful response
    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Rate limiting info endpoint (optional - for monitoring)
app.get('/api/stats', (req, res) => {
  res.json({
    message: 'Stats endpoint - implement rate limiting tracking here',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║  AI Writing Detector - Proxy Server           ║
╚════════════════════════════════════════════════╝

✅ Server running on port ${PORT}
🔑 API Key configured: ${ANTHROPIC_API_KEY ? 'Yes' : 'No'}
�� CORS enabled for: ${process.env.ALLOWED_ORIGINS || 'all origins'}

Endpoints:
  GET  /health          - Health check
  POST /api/analyze     - Proxy to Anthropic API
  GET  /api/stats       - Usage statistics

Press Ctrl+C to stop
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  process.exit(0);
});
