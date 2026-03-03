#!/bin/bash

# -------------------------------
# 🚀 Simple Deploy Script
# Pulls from 'main', rebuilds, and restarts the app
# -------------------------------

set -e  # Stop script on any error

echo "📦 Installing dependencies..."
npm install

echo "🛠️ Building the application..."
npm run build

echo "🚀 Restarting PM2 process (ID: 23)..."
pm2 start 23

echo "✅ Deployment complete!"
