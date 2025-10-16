/**
 * CF AI Cloudflare Assistant - Main Worker
 * An intelligent AI agent built on Cloudflare's platform
 */

import { Ai } from '@cloudflare/ai';
import { DurableObject } from './durable-object.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS headers for all responses
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    // Handle preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
      // Route handling
      switch (path) {
        case '/':
          return new Response(getIndexHTML(), {
            headers: { 'Content-Type': 'text/html', ...corsHeaders }
          });

        case '/chat':
          return await handleChat(request, env, ctx);

        case '/health':
          return new Response(JSON.stringify({ status: 'healthy', timestamp: new Date().toISOString() }), {
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
          });

        default:
          return new Response('Not Found', { status: 404, headers: corsHeaders });
      }
    } catch (error) {
      console.error('Worker error:', error);
      return new Response(JSON.stringify({ 
        error: 'Internal Server Error', 
        message: error.message 
      }), { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      });
    }
  }
};

/**
 * Handle chat requests with AI processing
 */
async function handleChat(request, env, ctx) {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const { message, sessionId } = await request.json();
    
    if (!message || !sessionId) {
      return new Response(JSON.stringify({ 
        error: 'Missing required fields: message, sessionId' 
      }), { 
        status: 400, 
        headers: { 'Content-Type': 'application/json' } 
      });
    }

    // Get or create Durable Object for session management
    const durableObjectId = env.CHAT_SESSIONS.idFromName(sessionId);
    const durableObject = env.CHAT_SESSIONS.get(durableObjectId);

    // Process the chat message
    const response = await durableObject.processMessage(message, env);

    return new Response(JSON.stringify(response), {
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Chat handling error:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to process chat message',
      details: error.message 
    }), { 
      status: 500, 
      headers: { 'Content-Type': 'application/json' } 
    });
  }
}

/**
 * Serve the main HTML page
 */
function getIndexHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CF AI Cloudflare Assistant</title>
    <link rel="stylesheet" href="/style.css">
</head>
<body>
    <div class="container">
        <header class="header">
            <div class="logo">
                <h1>🤖 CF AI Assistant</h1>
                <p>Powered by Cloudflare Workers AI</p>
            </div>
        </header>
        
        <main class="chat-container">
            <div class="chat-messages" id="chatMessages">
                <div class="message assistant-message">
                    <div class="message-content">
                        <strong>CF AI Assistant:</strong> Hello! I'm your Cloudflare AI Assistant. I can help you with:
                        <ul>
                            <li>Cloudflare services and APIs</li>
                            <li>Web performance optimization</li>
                            <li>Security best practices</li>
                            <li>Edge computing concepts</li>
                        </ul>
                        What would you like to know?
                    </div>
                </div>
            </div>
            
            <div class="chat-input-container">
                <div class="input-group">
                    <input type="text" id="messageInput" placeholder="Ask me about Cloudflare services..." autocomplete="off">
                    <button id="sendButton" type="button">Send</button>
                </div>
                <div class="typing-indicator" id="typingIndicator" style="display: none;">
                    <span>CF AI is thinking...</span>
                </div>
            </div>
        </main>
        
        <footer class="footer">
            <p>Built with ❤️ for Cloudflare's Software Engineering Internship Program</p>
        </footer>
    </div>
    
    <script src="/script.js"></script>
</body>
</html>`;
}

// Export the Durable Object class
export { ChatSession };
