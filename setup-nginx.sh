#!/bin/bash

echo "================================"
echo "Nginx Configuration Script"
echo "================================"

# Backup existing config
echo "Backing up existing Nginx config..."
cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup

# Copy new config
echo "Installing new Nginx config..."
cp nginx-config.conf /etc/nginx/sites-available/default

# Test Nginx config
echo "Testing Nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    echo "Nginx config is valid!"
    echo "Restarting Nginx..."
    systemctl restart nginx
    echo ""
    echo "================================"
    echo "Setup Complete!"
    echo "================================"
    echo ""
    echo "Your application is now running at:"
    echo "http://72.61.242.35"
    echo ""
    echo "Useful commands:"
    echo "  pm2 list          - View all running apps"
    echo "  pm2 logs          - View logs"
    echo "  pm2 restart all   - Restart all apps"
    echo "================================"
else
    echo "Error: Nginx config is invalid!"
    echo "Restoring backup..."
    cp /etc/nginx/sites-available/default.backup /etc/nginx/sites-available/default
    exit 1
fi
