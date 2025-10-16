# CF AI Cloudflare Assistant - Deployment Script (Windows PowerShell)
# This script helps deploy the application to Cloudflare

Write-Host "🚀 CF AI Cloudflare Assistant - Deployment Script" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# Check if wrangler is installed
try {
    $wranglerVersion = wrangler --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "Wrangler not found"
    }
    Write-Host "✅ Wrangler CLI is ready" -ForegroundColor Green
} catch {
    Write-Host "❌ Wrangler CLI not found. Please install it with: npm install -g wrangler" -ForegroundColor Red
    exit 1
}

# Check if user is logged in
try {
    wrangler whoami 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "Not logged in"
    }
} catch {
    Write-Host "🔐 Please login to Cloudflare:" -ForegroundColor Yellow
    wrangler login
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Blue
npm install

# Check if wrangler.toml exists
if (-not (Test-Path "wrangler.toml")) {
    Write-Host "❌ wrangler.toml not found. Please create it first." -ForegroundColor Red
    exit 1
}

# Deploy to development first
Write-Host "🧪 Deploying to development environment..." -ForegroundColor Blue
wrangler deploy --env development

Write-Host "✅ Development deployment complete!" -ForegroundColor Green

# Ask if user wants to deploy to production
$deployProduction = Read-Host "🚀 Deploy to production? (y/N)"
if ($deployProduction -eq "y" -or $deployProduction -eq "Y") {
    Write-Host "🚀 Deploying to production..." -ForegroundColor Blue
    wrangler deploy --env production
    Write-Host "✅ Production deployment complete!" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Skipping production deployment" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "1. Enable Workers AI in your Cloudflare dashboard"
Write-Host "2. Verify Llama 3.3 model access"
Write-Host "3. Test your deployment at the provided URL"
Write-Host "4. Check the health endpoint: /health"
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "- README.md - Project overview and setup"
Write-Host "- DEPLOYMENT.md - Detailed deployment guide"
Write-Host "- PROMPTS.md - AI prompts documentation"
Write-Host ""
Write-Host "🔗 Useful commands:" -ForegroundColor Cyan
Write-Host "- wrangler dev - Start development server"
Write-Host "- wrangler tail - View logs"
Write-Host "- wrangler whoami - Check login status"
Write-Host ""
Write-Host "Happy coding! 🎯" -ForegroundColor Green
