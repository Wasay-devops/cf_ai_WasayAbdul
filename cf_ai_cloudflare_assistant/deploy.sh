#!/bin/bash

# CF AI Cloudflare Assistant - Deployment Script
# This script helps deploy the application to Cloudflare

set -e

echo "🚀 CF AI Cloudflare Assistant - Deployment Script"
echo "=================================================="

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler CLI not found. Please install it with: npm install -g wrangler"
    exit 1
fi

# Check if user is logged in
if ! wrangler whoami &> /dev/null; then
    echo "🔐 Please login to Cloudflare:"
    wrangler login
fi

echo "✅ Wrangler CLI is ready"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if wrangler.toml exists
if [ ! -f "wrangler.toml" ]; then
    echo "❌ wrangler.toml not found. Please create it first."
    exit 1
fi

# Deploy to development first
echo "🧪 Deploying to development environment..."
wrangler deploy --env development

echo "✅ Development deployment complete!"

# Ask if user wants to deploy to production
read -p "🚀 Deploy to production? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🚀 Deploying to production..."
    wrangler deploy --env production
    echo "✅ Production deployment complete!"
else
    echo "ℹ️  Skipping production deployment"
fi

echo ""
echo "🎉 Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Enable Workers AI in your Cloudflare dashboard"
echo "2. Verify Llama 3.3 model access"
echo "3. Test your deployment at the provided URL"
echo "4. Check the health endpoint: /health"
echo ""
echo "📚 Documentation:"
echo "- README.md - Project overview and setup"
echo "- DEPLOYMENT.md - Detailed deployment guide"
echo "- PROMPTS.md - AI prompts documentation"
echo ""
echo "🔗 Useful commands:"
echo "- wrangler dev - Start development server"
echo "- wrangler tail - View logs"
echo "- wrangler whoami - Check login status"
echo ""
echo "Happy coding! 🎯"
