/**
 * Simple test server to verify our AI agent works locally
 * This bypasses Cloudflare Workers for local testing
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8787;

// Simple in-memory storage for testing
let conversations = {};

// Serve static files
function serveStaticFile(res, filePath, contentType) {
    const fullPath = path.join(__dirname, 'public', filePath);
    
    fs.readFile(fullPath, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end('File not found');
            return;
        }
        
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
}

// Mock AI response function
function generateMockAIResponse(message, sessionId) {
    // Simple mock responses based on keywords
    const responses = {
        'hello': 'Hello! I\'m your CF AI Cloudflare Assistant. I can help you with Cloudflare services, Workers, Pages, security, and performance optimization. What would you like to know?',
        'worker': 'Cloudflare Workers are serverless functions that run at the edge. They allow you to run JavaScript code close to your users for better performance. You can deploy them using the Wrangler CLI.',
        'page': 'Cloudflare Pages is a JAMstack platform for static sites. It provides global CDN, automatic deployments from Git, and serverless functions. Perfect for React, Vue, and other static frameworks.',
        'security': 'Cloudflare offers comprehensive security features including DDoS protection, WAF (Web Application Firewall), Bot Management, and SSL/TLS encryption. These protect your applications from various threats.',
        'performance': 'Cloudflare\'s global network with 300+ locations provides excellent performance optimization. Features include CDN, image optimization, minification, and edge caching.',
        'default': 'I\'m here to help with Cloudflare services! You can ask me about Workers, Pages, security, performance, CDN, DNS, or any other Cloudflare features. What specific topic interests you?'
    };
    
    const lowerMessage = message.toLowerCase();
    
    for (const [keyword, response] of Object.entries(responses)) {
        if (lowerMessage.includes(keyword)) {
            return response;
        }
    }
    
    return responses.default;
}

// Handle chat requests
function handleChat(req, res) {
    let body = '';
    
    req.on('data', chunk => {
        body += chunk.toString();
    });
    
    req.on('end', () => {
        try {
            const { message, sessionId } = JSON.parse(body);
            
            if (!message || !sessionId) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Missing required fields' }));
                return;
            }
            
            // Store conversation
            if (!conversations[sessionId]) {
                conversations[sessionId] = [];
            }
            conversations[sessionId].push({
                role: 'user',
                content: message,
                timestamp: new Date().toISOString()
            });
            
            // Generate AI response
            const aiResponse = generateMockAIResponse(message, sessionId);
            
            // Store AI response
            conversations[sessionId].push({
                role: 'assistant',
                content: aiResponse,
                timestamp: new Date().toISOString()
            });
            
            // Return response
            res.writeHead(200, { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type'
            });
            res.end(JSON.stringify({
                success: true,
                response: aiResponse,
                sessionId: sessionId
            }));
            
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to process request' }));
        }
    });
}

// Create server
const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = url.pathname;
    
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    switch (pathname) {
        case '/':
            serveStaticFile(res, 'index.html', 'text/html');
            break;
            
        case '/style.css':
            serveStaticFile(res, 'style.css', 'text/css');
            break;
            
        case '/script.js':
            serveStaticFile(res, 'script.js', 'application/javascript');
            break;
            
        case '/health':
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                status: 'healthy', 
                timestamp: new Date().toISOString(),
                mode: 'test-server'
            }));
            break;
            
        case '/chat':
            if (req.method === 'POST') {
                handleChat(req, res);
            } else {
                res.writeHead(405);
                res.end('Method not allowed');
            }
            break;
            
        default:
            res.writeHead(404);
            res.end('Not found');
    }
});

server.listen(PORT, () => {
    console.log(`🚀 CF AI Cloudflare Assistant - Test Server`);
    console.log(`==========================================`);
    console.log(`📍 Server running at: http://localhost:${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);
    console.log(`💬 Chat interface: http://localhost:${PORT}/`);
    console.log(``);
    console.log(`🧪 This is a test server with mock AI responses`);
    console.log(`🔧 For full AI functionality, deploy to Cloudflare`);
    console.log(``);
    console.log(`Press Ctrl+C to stop the server`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down test server...');
    server.close(() => {
        console.log('✅ Server stopped');
        process.exit(0);
    });
});
