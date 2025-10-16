# Deployment Guide

This guide will help you deploy the CF AI Cloudflare Assistant to Cloudflare's platform.

## Prerequisites

1. **Cloudflare Account**: Sign up at [cloudflare.com](https://cloudflare.com)
2. **Wrangler CLI**: Install with `npm install -g wrangler`
3. **Node.js**: Version 18 or higher
4. **Git**: For version control

## Setup Steps

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd cf-ai-cloudflare-assistant
npm install
```

### 2. Configure Cloudflare

1. **Login to Cloudflare**:
   ```bash
   wrangler login
   ```

2. **Get your Account ID**:
   - Go to Cloudflare Dashboard
   - Copy your Account ID from the right sidebar

3. **Update wrangler.toml**:
   ```toml
   # Add your account ID
   account_id = "your-account-id-here"
   ```

### 3. Enable Workers AI

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **Workers & Pages** > **AI**
3. Enable **Workers AI**
4. Verify **Llama 3.3** model access

### 4. Deploy the Application

#### Development Deployment
```bash
# Deploy to development environment
npm run dev
```

#### Production Deployment
```bash
# Deploy to production
npm run deploy:production
```

### 5. Configure Custom Domain (Optional)

1. Go to **Workers & Pages** > **Your Worker**
2. Click **Custom Domains**
3. Add your domain
4. Update DNS records as instructed

## Environment Configuration

### Required Environment Variables

Create a `.env` file:
```env
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_api_token
```

### Workers AI Configuration

Ensure these bindings are configured in `wrangler.toml`:

```toml
# AI binding
[[ai]]
binding = "AI"

# Durable Objects binding
[[durable_objects.bindings]]
name = "CHAT_SESSIONS"
class_name = "ChatSession"
```

## Verification

### 1. Health Check
Visit: `https://your-worker.your-subdomain.workers.dev/health`

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 2. Chat Interface
Visit: `https://your-worker.your-subdomain.workers.dev/`

You should see the chat interface.

### 3. Test AI Functionality
1. Open the chat interface
2. Send a test message
3. Verify AI response

## Troubleshooting

### Common Issues

#### 1. "AI binding not found"
- Ensure Workers AI is enabled in your account
- Check that the AI binding is configured in `wrangler.toml`

#### 2. "Durable Object not found"
- Verify the Durable Object binding configuration
- Check that the class is properly exported

#### 3. "CORS errors"
- Ensure CORS headers are set in the Worker
- Check browser console for specific errors

#### 4. "Model not available"
- Verify Llama 3.3 access in Workers AI dashboard
- Check account permissions

### Debug Mode

Enable debug logging:
```bash
wrangler dev --local --debug
```

### Logs

View Worker logs:
```bash
wrangler tail
```

## Performance Optimization

### 1. Caching
- Static assets are cached at the edge
- AI responses can be cached for repeated queries

### 2. Rate Limiting
- Implement rate limiting for AI requests
- Use Durable Objects for session management

### 3. Monitoring
- Monitor Worker performance in Cloudflare Dashboard
- Set up alerts for errors and high usage

## Security Considerations

### 1. API Security
- All requests go through Cloudflare's security features
- DDoS protection is automatically enabled

### 2. Data Privacy
- Conversations are stored in Durable Objects
- No data is logged or stored permanently
- Sessions can be cleared by users

### 3. Access Control
- Consider adding authentication for production use
- Implement rate limiting for abuse prevention

## Scaling

### 1. Global Distribution
- Workers run at 300+ locations worldwide
- Automatic scaling based on demand

### 2. Durable Objects
- Each session gets its own Durable Object
- Automatic load balancing

### 3. AI Processing
- Workers AI scales automatically
- No infrastructure management required

## Monitoring and Analytics

### 1. Cloudflare Analytics
- View in Cloudflare Dashboard
- Monitor requests, errors, and performance

### 2. Custom Metrics
- Add custom metrics in Worker code
- Monitor AI response times and accuracy

### 3. Alerts
- Set up alerts for high error rates
- Monitor AI model performance

## Backup and Recovery

### 1. Code Backup
- Use Git for version control
- Regular commits and pushes

### 2. Configuration Backup
- Backup `wrangler.toml` and environment variables
- Document deployment procedures

### 3. Data Recovery
- Durable Object data is automatically backed up
- Sessions can be restored from storage

## Cost Optimization

### 1. Workers Pricing
- Pay per request
- Free tier available

### 2. AI Usage
- Monitor AI model usage
- Optimize prompts for efficiency

### 3. Storage
- Durable Objects have storage limits
- Clean up old sessions regularly

## Support

### 1. Documentation
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Workers AI Docs](https://developers.cloudflare.com/workers-ai/)
- [Durable Objects Docs](https://developers.cloudflare.com/durable-objects/)

### 2. Community
- [Cloudflare Community](https://community.cloudflare.com/)
- [Discord Server](https://discord.cloudflare.com/)

### 3. Professional Support
- Cloudflare Support (paid plans)
- Enterprise support available

---

**Need help?** Open an issue in the repository or contact the development team.
