#!/bin/bash

echo "=== Manual Agency Frontend Deploy ==="

# Build locally
echo "Building agency frontend locally..."
cd agency/frontend
npm run build

# Create tar file
echo "Creating deployment package..."
cd build
tar -czf ../../../agency-build.tar.gz *
cd ../../../

echo "Upload agency-build.tar.gz to production server manually and run:"
echo "cd /var/www/Lup/agency/backend"
echo "rm -rf public/*"
echo "tar -xzf /path/to/agency-build.tar.gz -C public/"
echo "pm2 restart agency"