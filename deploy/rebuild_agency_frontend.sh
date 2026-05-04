#!/bin/bash

# Rebuild and Deploy Agency Frontend
# This ensures the latest code with correct baseURL is deployed

echo "=== Rebuilding Agency Frontend ==="

cd /var/www/Lup/agency/frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Build the frontend
echo "Building frontend..."
npm run build

if [ $? -eq 0 ]; then
    echo "✓ Build successful"
    
    # Copy build to backend/public
    echo "Deploying to backend/public..."
    rm -rf ../backend/public/*
    cp -r build/* ../backend/public/
    
    echo "✓ Deployment complete"
    
    # List files to verify
    echo ""
    echo "Deployed files:"
    ls -lh ../backend/public/
    
else
    echo "✗ Build failed"
    exit 1
fi

echo ""
echo "=== Build and Deploy Complete ==="
echo "Please clear browser cache and test from mobile app"
