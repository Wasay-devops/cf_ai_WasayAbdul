# Quick Start Guide

Get your CF AI Cloudflare Assistant up and running in minutes!

## 🚀 Prerequisites

- Cloudflare account (free tier works)
- Node.js 18+ installed
- Git installed

## ⚡ 5-Minute Setup

### 1. Clone and Install
```bash
git clone <your-repo-url>
cd cf-ai-cloudflare-assistant
npm install
```

### 2. Install Wrangler CLI
```bash
npm install -g wrangler
```

### 3. Login to Cloudflare
```bash
wrangler login
```

### 4. Deploy (Choose your platform)

**Windows:**
```powershell
.\deploy.ps1
```

**Mac/Linux:**
```bash
./deploy.sh
```

**Manual:**
```bash
wrangler deploy
```

### 5. Enable Workers AI
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **Workers & Pages** > **AI**
3. Enable **Workers AI**
4. Verify **Llama 3.3** access

## 🎯 Test Your Deployment

1. **Health Check**: Visit `/health` endpoint
2. **Chat Interface**: Visit your Worker URL
3. **Test AI**: Send a message like "How do I use Cloudflare Workers?"

## 🔧 Configuration

### Update wrangler.toml
```toml
# Add your account ID
account_id = "your-account-id-here"
```

### Environment Variables (Optional)
Create `.env` file:
```env
CLOUDFLARE_ACCOUNT_ID=your_account_id
```

## 🐛 Troubleshooting

### Common Issues

**"AI binding not found"**
- Enable Workers AI in dashboard
- Check AI binding in wrangler.toml

**"Durable Object not found"**
- Verify Durable Object binding
- Check class export in worker.js

**"CORS errors"**
- CORS headers are included
- Check browser console

### Debug Commands
```bash
# View logs
wrangler tail

# Development mode
wrangler dev

# Check login
wrangler whoami
```

## 📱 Usage

1. Open your deployed Worker URL
2. Start chatting with the AI assistant
3. Ask about Cloudflare services, APIs, or general topics
4. The AI maintains conversation context

### Example Questions
- "How do I set up Cloudflare Workers?"
- "What's the difference between Pages and Workers?"
- "Help me optimize my website performance"
- "Explain Cloudflare's security features"

## 🎨 Customization

### Modify AI Behavior
Edit prompts in `src/durable-object.js`:
```javascript
createSystemPrompt() {
  return `Your custom system prompt here...`;
}
```

### Update Styling
Edit `public/style.css` for custom appearance.

### Add Features
Extend the Worker in `src/worker.js`.

## 📊 Monitoring

### View Analytics
- Cloudflare Dashboard > Workers & Pages
- Monitor requests, errors, performance

### View Logs
```bash
wrangler tail --format=pretty
```

## 🔄 Updates

### Redeploy Changes
```bash
wrangler deploy
```

### Development Mode
```bash
wrangler dev
# Makes changes at http://localhost:8787
```

## 🆘 Need Help?

1. **Check Documentation**: README.md, DEPLOYMENT.md
2. **Review Logs**: `wrangler tail`
3. **Test Health**: Visit `/health` endpoint
4. **Community**: Cloudflare Community Forum

## 🎉 Success!

Your AI assistant is now running on Cloudflare's global network! 

**Features Working:**
- ✅ AI-powered responses with Llama 3.3
- ✅ Conversation memory with Durable Objects
- ✅ Real-time chat interface
- ✅ Global edge deployment
- ✅ Automatic scaling

**Next Steps:**
- Customize the AI prompts
- Add authentication if needed
- Monitor usage and performance
- Share with others!

---

**Built with ❤️ for Cloudflare's Software Engineering Internship Program**
