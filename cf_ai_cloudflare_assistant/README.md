# CF AI Cloudflare Assistant

An intelligent AI agent built on Cloudflare's platform that helps users understand and work with Cloudflare services. This application demonstrates the power of AI at the edge with real-time conversation capabilities.

## 🚀 Features

- **AI-Powered Assistant**: Uses Llama 3.3 via Workers AI for intelligent responses
- **Real-time Chat Interface**: Built with Cloudflare Pages for instant communication
- **Conversation Memory**: Maintains context across chat sessions using Durable Objects
- **Workflow Coordination**: Orchestrates AI responses with state management
- **Cloudflare Integration**: Provides expert knowledge about Cloudflare services

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Cloudflare    │    │   Durable Object │    │   Workers AI    │
│     Pages       │◄──►│   (Memory/State) │◄──►│   (Llama 3.3)   │
│  (Chat UI)      │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

- **Frontend**: Cloudflare Pages with HTML/CSS/JavaScript
- **Backend**: Cloudflare Workers
- **AI**: Llama 3.3 via Workers AI
- **State Management**: Durable Objects
- **Deployment**: Cloudflare platform

## 🚀 Quick Start

### Prerequisites

- Cloudflare account with Workers AI enabled
- Wrangler CLI installed (`npm install -g wrangler`)

### Local Development

1. **Clone and setup**:
   ```bash
   git clone <your-repo-url>
   cd cf_ai_cloudflare_assistant
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp wrangler.toml.example wrangler.toml
   # Edit wrangler.toml with your account details
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** to `http://localhost:8787`

### Deploy to Cloudflare

1. **Login to Cloudflare**:
   ```bash
   wrangler login
   ```

2. **Deploy the application**:
   ```bash
   npm run deploy
   ```

3. **Access your deployed app** at the provided URL

## 📱 Usage

1. Open the chat interface
2. Ask questions about Cloudflare services, APIs, or general topics
3. The AI agent maintains conversation context
4. Get intelligent, contextual responses powered by Llama 3.3

### Example Queries

- "How do I set up Cloudflare Workers?"
- "What's the difference between Cloudflare Pages and Workers?"
- "Help me understand Cloudflare's security features"
- "How can I optimize my website performance with Cloudflare?"

## 🔧 Configuration

### Environment Variables

Create a `.env` file:
```env
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_api_token
```

### Workers AI Setup

Ensure Workers AI is enabled in your Cloudflare dashboard:
1. Go to Workers & Pages > AI
2. Enable Workers AI
3. Verify Llama 3.3 model access

## 📁 Project Structure

```
cf_ai_cloudflare_assistant/
├── src/
│   ├── worker.js              # Main Worker entry point
│   ├── durable-object.js      # Memory/state management
│   └── ai-handler.js          # AI integration logic
├── public/
│   ├── index.html             # Chat interface
│   ├── style.css              # Styling
│   └── script.js              # Frontend logic
├── wrangler.toml              # Cloudflare configuration
├── package.json               # Dependencies
├── README.md                  # This file
└── PROMPTS.md                 # AI prompts documentation
```

## 🧠 AI Capabilities

The AI agent is specialized in:
- Cloudflare services and APIs
- Web performance optimization
- Security best practices
- Edge computing concepts
- Real-time problem solving

## 🔒 Privacy & Security

- All conversations are processed securely on Cloudflare's edge
- No data is stored permanently without user consent
- Conversations can be cleared at any time
- Built-in rate limiting and abuse prevention

## 🤝 Contributing

This is a demonstration project for Cloudflare's internship program. Feel free to:
- Report issues
- Suggest improvements
- Fork and experiment

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section in this README
2. Review the PROMPTS.md for AI configuration
3. Open an issue in the repository

---

**Built with ❤️ for Cloudflare's Software Engineering Internship Program**
