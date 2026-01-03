#!/bin/bash

# Setup script for AI Writing Detector Backend Server
# This script helps you quickly set up the backend server

set -e  # Exit on error

echo ""
echo "╔════════════════════════════════════════════════╗"
echo "║  AI Writing Detector - Backend Setup          ║"
echo "╚════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "   Please install Node.js from https://nodejs.org"
    echo "   Minimum version required: 18.0.0"
    exit 1
fi

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18.0.0 or higher required"
    echo "   Current version: $(node -v)"
    echo "   Please upgrade Node.js from https://nodejs.org"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created from .env.example"
    echo ""
    echo "⚠️  IMPORTANT: Edit the .env file and add your Anthropic API key!"
    echo "   File location: $(pwd)/.env"
    echo ""
    read -p "Press Enter to open .env file in default editor..."

    # Try to open in editor
    if command -v nano &> /dev/null; then
        nano .env
    elif command -v vim &> /dev/null; then
        vim .env
    elif command -v vi &> /dev/null; then
        vi .env
    else
        echo "   Please manually edit: $(pwd)/.env"
    fi
else
    echo "✅ .env file already exists"
fi

echo ""
echo "╔════════════════════════════════════════════════╗"
echo "║  Setup Complete!                               ║"
echo "╚════════════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo ""
echo "1. Make sure your Anthropic API key is set in .env:"
echo "   ANTHROPIC_API_KEY=sk-ant-api03-your-key-here"
echo ""
echo "2. Start the development server:"
echo "   npm run dev"
echo ""
echo "3. Test the server:"
echo "   curl http://localhost:3000/health"
echo ""
echo "4. Load your Chrome extension and test it!"
echo ""
echo "For deployment instructions, see: README.md"
echo ""
