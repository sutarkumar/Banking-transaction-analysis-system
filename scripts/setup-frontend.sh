#!/bin/bash

# Banking System Frontend Development Setup
# This script sets up the frontend for local development

set -e

echo "🚀 Setting up Banking System Frontend..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

echo "✓ Node.js $(node -v)"
echo "✓ npm $(npm -v)"

# Navigate to frontend directory
cd frontend

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✓ .env file created with defaults"
else
    echo "✓ .env file already exists"
fi

echo ""
echo "✅ Frontend setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Ensure backend is running on http://localhost:5000"
echo "2. Run: npm start"
echo ""
echo "Frontend will open at: http://localhost:3000"
