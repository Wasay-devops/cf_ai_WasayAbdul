/**
 * Local AI Server with simulated Llama 3.3 responses
 * This simulates the real Cloudflare Workers AI experience locally
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8787;

// Simulated conversation storage
let conversations = {};

// Simulated Llama 3.3 AI responses
function simulateLlamaAI(message, conversationHistory) {
    const lowerMessage = message.toLowerCase();
    
    // Simulate AI thinking time
    const thinkingTime = Math.random() * 1000 + 500; // 500-1500ms
    
    // Advanced AI responses based on context
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return {
            response: 'Hello! I\'m your CF AI Cloudflare Assistant, powered by Llama 3.3. I can help you with Cloudflare services, Workers, Pages, security, and performance optimization. What would you like to know?',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('worker') && (lowerMessage.includes('how') || lowerMessage.includes('deploy'))) {
        return {
            response: 'To deploy Cloudflare Workers:\n\n1. **Install Wrangler CLI**: `npm install -g wrangler`\n2. **Login to Cloudflare**: `wrangler login`\n3. **Initialize a Worker**: `wrangler init my-worker`\n4. **Deploy**: `wrangler deploy`\n\nWorkers run at the edge in 300+ locations worldwide, providing ultra-low latency. They support JavaScript, TypeScript, Rust, and other languages.',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('page') && (lowerMessage.includes('how') || lowerMessage.includes('what'))) {
        return {
            response: 'Cloudflare Pages is a JAMstack platform for static sites and full-stack applications:\n\n**Features:**\n- Global CDN with 300+ locations\n- Automatic deployments from Git\n- Serverless functions support\n- Custom domains and SSL\n- Preview deployments\n\n**Perfect for:** React, Vue, Angular, Next.js, and other modern frameworks.',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('security') || lowerMessage.includes('ddos') || lowerMessage.includes('waf')) {
        return {
            response: 'Cloudflare provides comprehensive security features:\n\n**Core Security:**\n- DDoS protection (up to 100+ Tbps)\n- Web Application Firewall (WAF)\n- Bot Management with ML\n- SSL/TLS encryption\n- Rate limiting\n\n**Advanced Features:**\n- Zero Trust network access\n- Browser isolation\n- Email security\n- API protection',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('performance') || lowerMessage.includes('optimize') || lowerMessage.includes('speed')) {
        return {
            response: 'Cloudflare optimizes performance through:\n\n**Global Network:**\n- 300+ data centers worldwide\n- <50ms latency to 95% of users\n- Automatic failover\n\n**Optimization Features:**\n- Image optimization (WebP, AVIF)\n- Minification (CSS, JS, HTML)\n- Brotli compression\n- HTTP/3 support\n- Smart routing',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('durable') || lowerMessage.includes('object')) {
        return {
            response: 'Durable Objects are Cloudflare\'s strongly consistent data store:\n\n**Key Features:**\n- Stateful, persistent storage\n- Global uniqueness\n- Real-time coordination\n- Automatic scaling\n\n**Use Cases:**\n- Chat applications\n- Collaborative tools\n- Real-time games\n- Session management\n- Distributed systems',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('edge') || lowerMessage.includes('global')) {
        return {
            response: 'Cloudflare\'s edge computing platform:\n\n**Global Reach:**\n- 300+ cities worldwide\n- 50ms latency to 95% of users\n- Automatic traffic routing\n\n**Edge Features:**\n- Workers (serverless functions)\n- KV storage (global key-value)\n- Durable Objects (stateful)\n- R2 storage (object storage)\n- Analytics and insights',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('api') || lowerMessage.includes('rest')) {
        return {
            response: 'Cloudflare provides powerful APIs:\n\n**API Types:**\n- REST API (comprehensive)\n- GraphQL API (flexible)\n- Workers API (programmatic)\n\n**Common Use Cases:**\n- Automating deployments\n- Managing DNS records\n- Configuring security rules\n- Monitoring analytics\n- Integrating with CI/CD',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('cost') || lowerMessage.includes('price') || lowerMessage.includes('billing')) {
        return {
            response: 'Cloudflare pricing structure:\n\n**Free Tier:**\n- Unlimited bandwidth\n- Basic security features\n- Global CDN\n- SSL certificates\n\n**Paid Plans:**\n- Pro: $20/month (advanced features)\n- Business: $200/month (priority support)\n- Enterprise: Custom pricing\n\n**Workers AI:**\n- Pay-per-request model\n- Generous free tier\n- Competitive pricing',
            thinkingTime: thinkingTime
        };
    }
    
    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
        return {
            response: 'I can help you with:\n\n**Cloudflare Services:**\n- Workers (serverless functions)\n- Pages (static site hosting)\n- Security (DDoS, WAF, Bot Management)\n- Performance (CDN, optimization)\n- DNS and domain management\n\n**Development:**\n- API integration\n- Deployment strategies\n- Best practices\n- Troubleshooting\n\nWhat specific topic interests you?',
            thinkingTime: thinkingTime
        };
    }
    
    // Default intelligent response
    return {
        response: 'I\'m here to help with Cloudflare services! I can assist with Workers, Pages, security, performance, CDN, DNS, Durable Objects, and more. What specific Cloudflare topic would you like to explore?',
        thinkingTime: thinkingTime
    };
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

// Handle chat requests with simulated AI
async function handleChat(req, res) {
    let body = '';
    
    req.on('data', chunk => {
        body += chunk.toString();
    });
    
    req.on('end', async () => {
        try {
            const { message, sessionId } = JSON.parse(body);
            
            if (!message || !sessionId) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Missing required fields' }));
                return;
            }
            
            // Store user message
            if (!conversations[sessionId]) {
                conversations[sessionId] = [];
            }
            conversations[sessionId].push({
                role: 'user',
                content: message,
                timestamp: new Date().toISOString()
            });
            
            // Get conversation history for context
            const conversationHistory = conversations[sessionId].slice(-6); // Last 6 messages
            
            // Simulate AI processing time
            const aiResponse = simulateLlamaAI(message, conversationHistory);
            await new Promise(resolve => setTimeout(resolve, aiResponse.thinkingTime));
            
            // Store AI response
            conversations[sessionId].push({
                role: 'assistant',
                content: aiResponse.response,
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
                response: aiResponse.response,
                sessionId: sessionId,
                model: 'llama-3.3-11b-instruct',
                processingTime: aiResponse.thinkingTime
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
                mode: 'local-ai-server',
                model: 'llama-3.3-11b-instruct (simulated)',
                features: ['conversation-memory', 'context-aware', 'realistic-timing']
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
    console.log(`🚀 CF AI Cloudflare Assistant - Local AI Server`);
    console.log(`==============================================`);
    console.log(`📍 Server running at: http://localhost:${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);
    console.log(`💬 Chat interface: http://localhost:${PORT}/`);
    console.log(``);
    console.log(`🧠 AI Model: Llama 3.3-11b-instruct (simulated)`);
    console.log(`⚡ Features: Conversation memory, context awareness, realistic timing`);
    console.log(`🔧 For real AI: Deploy to Cloudflare with Workers AI`);
    console.log(``);
    console.log(`Press Ctrl+C to stop the server`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down AI server...');
    server.close(() => {
        console.log('✅ AI server stopped');
        process.exit(0);
    });
});
