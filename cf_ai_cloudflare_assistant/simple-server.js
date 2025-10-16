const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8787;

// Simple in-memory storage
let conversations = {};

// Mock AI responses with better intelligence
function getAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // More specific keyword matching
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return 'Hello! I\'m your CF AI Cloudflare Assistant. I can help you with Cloudflare services, Workers, Pages, security, and performance optimization. What would you like to know?';
    }
    
    if (lowerMessage.includes('worker') && (lowerMessage.includes('how') || lowerMessage.includes('what') || lowerMessage.includes('deploy'))) {
        return 'Cloudflare Workers are serverless functions that run at the edge. To deploy them: 1) Install Wrangler CLI: npm install -g wrangler, 2) Login: wrangler login, 3) Deploy: wrangler deploy. They allow you to run JavaScript code close to your users for better performance.';
    }
    
    if (lowerMessage.includes('page') && (lowerMessage.includes('how') || lowerMessage.includes('what') || lowerMessage.includes('difference'))) {
        return 'Cloudflare Pages is a JAMstack platform for static sites. It provides global CDN, automatic deployments from Git, and serverless functions. Perfect for React, Vue, and other static frameworks.';
    }
    
    if (lowerMessage.includes('security') || lowerMessage.includes('ddos') || lowerMessage.includes('waf')) {
        return 'Cloudflare offers comprehensive security features including DDoS protection, WAF (Web Application Firewall), Bot Management, and SSL/TLS encryption. These protect your applications from various threats.';
    }
    
    if (lowerMessage.includes('performance') || lowerMessage.includes('optimize') || lowerMessage.includes('speed')) {
        return 'Cloudflare\'s global network with 300+ locations provides excellent performance optimization. Features include CDN, image optimization, minification, and edge caching.';
    }
    
    if (lowerMessage.includes('cdn') || lowerMessage.includes('cache')) {
        return 'Cloudflare\'s CDN (Content Delivery Network) caches your content at 300+ locations worldwide, reducing latency and improving load times. It automatically optimizes images and minifies CSS/JS.';
    }
    
    if (lowerMessage.includes('dns') || lowerMessage.includes('domain')) {
        return 'Cloudflare DNS is fast, secure, and reliable. It provides DNS resolution in under 10ms globally. You can also use 1.1.1.1 for public DNS resolution.';
    }
    
    if (lowerMessage.includes('durable') || lowerMessage.includes('object')) {
        return 'Durable Objects are Cloudflare\'s strongly consistent data store. They provide stateful, persistent storage for Workers and are perfect for real-time applications, chat systems, and collaborative tools.';
    }
    
    if (lowerMessage.includes('edge') || lowerMessage.includes('global')) {
        return 'Cloudflare\'s edge computing runs your code in 300+ cities worldwide, within 50ms of 95% of the internet-connected population. This provides ultra-low latency and global scalability.';
    }
    
    if (lowerMessage.includes('api') || lowerMessage.includes('rest')) {
        return 'Cloudflare provides powerful APIs for managing your services. You can use the REST API, GraphQL API, or Cloudflare Workers to build custom integrations and automations.';
    }
    
    if (lowerMessage.includes('ssl') || lowerMessage.includes('tls') || lowerMessage.includes('certificate')) {
        return 'Cloudflare provides free SSL/TLS certificates for all domains. It supports modern TLS protocols, automatic certificate management, and advanced security features like HSTS.';
    }
    
    if (lowerMessage.includes('bot') || lowerMessage.includes('crawler')) {
        return 'Cloudflare Bot Management uses machine learning to identify and block malicious bots while allowing legitimate traffic. It protects against scraping, credential stuffing, and other automated attacks.';
    }
    
    if (lowerMessage.includes('analytics') || lowerMessage.includes('metrics')) {
        return 'Cloudflare Analytics provides detailed insights into your traffic, performance, and security. You can view real-time data, historical trends, and custom dashboards.';
    }
    
    if (lowerMessage.includes('cost') || lowerMessage.includes('price') || lowerMessage.includes('billing')) {
        return 'Cloudflare offers a generous free tier with many features. Paid plans start at $20/month and provide additional features like advanced security, analytics, and priority support.';
    }
    
    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
        return 'I can help you with Cloudflare services! You can ask me about Workers, Pages, security, performance, CDN, DNS, Durable Objects, or any other Cloudflare features. What specific topic interests you?';
    }
    
    // Default response for unrecognized queries
    return 'I\'m here to help with Cloudflare services! You can ask me about Workers, Pages, security, performance, CDN, DNS, Durable Objects, or any other Cloudflare features. What specific topic interests you?';
}

// Serve static files
function serveFile(res, filePath, contentType) {
    const fullPath = path.join(__dirname, 'public', filePath);
    
    if (!fs.existsSync(fullPath)) {
        res.writeHead(404);
        res.end('File not found');
        return;
    }
    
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
            const aiResponse = getAIResponse(message);
            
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
            serveFile(res, 'index.html', 'text/html');
            break;
            
        case '/style.css':
            serveFile(res, 'style.css', 'text/css');
            break;
            
        case '/script.js':
            serveFile(res, 'script.js', 'application/javascript');
            break;
            
        case '/health':
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                status: 'healthy', 
                timestamp: new Date().toISOString(),
                mode: 'simple-server'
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
    console.log(`🚀 CF AI Cloudflare Assistant - Simple Server`);
    console.log(`============================================`);
    console.log(`📍 Server running at: http://localhost:${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);
    console.log(`💬 Chat interface: http://localhost:${PORT}/`);
    console.log(``);
    console.log(`🧪 This is a simple test server with mock AI responses`);
    console.log(`🔧 For full AI functionality, deploy to Cloudflare`);
    console.log(``);
    console.log(`Press Ctrl+C to stop the server`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down server...');
    server.close(() => {
        console.log('✅ Server stopped');
        process.exit(0);
    });
});
