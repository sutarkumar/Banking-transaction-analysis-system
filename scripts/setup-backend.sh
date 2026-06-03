#!/bin/bash

# Banking System Backend Development Setup
# This script sets up the backend for local development

set -e

echo "🚀 Setting up Banking System Backend..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

echo "✓ Node.js $(node -v)"
echo "✓ npm $(npm -v)"

# Navigate to backend directory
cd backend

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit .env with your AWS credentials"
else
    echo "✓ .env file already exists"
fi

# Create uploads directory
mkdir -p uploads

echo ""
echo "✅ Backend setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Edit .env with your AWS credentials"
echo "2. Create DynamoDB tables (see docs/aws/DEPLOYMENT.md)"
echo "3. Run: npm run dev"
echo ""
echo "Backend will run at: http://localhost:5000"
