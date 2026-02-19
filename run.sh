#!/bin/bash

echo "===================================="
echo "  AI Interview Practice Platform"
echo "===================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed."
    echo "Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "[INFO] Node.js found: $(node --version)"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "[INFO] Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "[ERROR] Failed to install dependencies."
        exit 1
    fi
fi

echo ""
echo "[INFO] Starting development server..."
echo "[INFO] Open http://localhost:3000 in your browser"
echo "[INFO] Press Ctrl+C to stop the server"
echo ""

npm run dev
