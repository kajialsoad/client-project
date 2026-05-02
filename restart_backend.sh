#!/bin/bash

# Restart Backend Script
# This script will restart the admin backend server

echo "================================"
echo "🔄 Restarting Backend Server..."
echo "================================"
echo ""

# Check if we're on the server
if [ -d "/var/www/Lup" ]; then
    echo "✅ Running on VPS server"
    echo ""
    
    # Restart admin backend
    echo "1. Restarting admin backend..."
    cd /var/www/Lup/admin/backend
    pm2 restart admin-backend
    
    echo ""
    echo "2. Checking status..."
    pm2 list | grep admin-backend
    
    echo ""
    echo "3. Showing recent logs..."
    pm2 logs admin-backend --lines 20 --nostream
    
    echo ""
    echo "✅ Backend restarted successfully!"
    echo "🌐 Admin Panel: https://admin.luplive.com"
    
else
    echo "⚠️  Not on VPS server"
    echo ""
    echo "To restart backend on server, run:"
    echo "  ssh root@72.61.242.35"
    echo "  cd /var/www/Lup/admin/backend"
    echo "  pm2 restart admin-backend"
    echo ""
    echo "Or run this script on the server:"
    echo "  scp restart_backend.sh root@72.61.242.35:/root/"
    echo "  ssh root@72.61.242.35 'bash /root/restart_backend.sh'"
fi

echo ""
echo "================================"
