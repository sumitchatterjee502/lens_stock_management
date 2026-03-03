#!/bin/bash
set -e

# Install/update dependencies
echo "Installing dependencies..."
npm install

# DB Migration
echo "DB Migration Started..."
npx sequelize-cli db:migrate

# Restart the PM2 process
echo "Restarting PM2 process with ID 1..."
pm2 restart 22

# Save the PM2 process list
echo "Saving PM2 process list..."
pm2 save

echo "✅ Deployment completed successfully."
