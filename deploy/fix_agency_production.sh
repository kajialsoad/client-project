#!/bin/bash

echo "=== Fixing Agency Frontend on Production Server ==="

# SSH into production and run commands
ssh root@admin.luplive.com << 'ENDSSH'

echo "Step 1: Cleaning agency frontend dependencies..."
cd /var/www/Lup/agency/frontend
rm -rf node_modules package-lock.json

echo "Step 2: Installing fresh dependencies..."
npm install

echo "Step 3: Building agency frontend..."
npm run build

echo "Step 4: Copying built files to backend..."
cd /var/www/Lup/agency/backend
rm -rf public/*
cp -r ../frontend/build/* public/

echo "Step 5: Restarting agency backend..."
pm2 restart agency

echo "Step 6: Checking agency backend status..."
pm2 info agency

echo "=== Agency Frontend Fixed Successfully ==="

ENDSSH

echo "Done! Agency Center should now work properly."