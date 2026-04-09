#!/bin/bash

set -euo pipefail

DOMAIN="admin.luplive.com"
SERVER_IP="72.61.242.35"
NGINX_DEFAULT="/etc/nginx/sites-available/default"
BACKUP_PATH="/etc/nginx/sites-available/default.backup.$(date +%Y%m%d_%H%M%S)"

echo "================================"
echo "Nginx HTTPS Setup Script"
echo "================================"

if [ "$(id -u)" -ne 0 ]; then
    echo "Please run as root: sudo bash setup-nginx.sh"
    exit 1
fi

if [ ! -f "nginx-config.conf" ]; then
    echo "Error: nginx-config.conf not found in current directory."
    exit 1
fi

echo "Backing up existing Nginx config to:"
echo "  $BACKUP_PATH"
cp "$NGINX_DEFAULT" "$BACKUP_PATH"

echo "Installing new Nginx config..."
cp nginx-config.conf "$NGINX_DEFAULT"

echo "Testing Nginx configuration..."
if ! nginx -t; then
    echo "Error: Nginx config is invalid!"
    echo "Restoring backup..."
    cp "$BACKUP_PATH" "$NGINX_DEFAULT"
    nginx -t
    exit 1
fi

echo "Reloading Nginx..."
systemctl reload nginx

# Ensure certbot exists (needed for HTTPS certificates)
if ! command -v certbot >/dev/null 2>&1; then
    echo "Installing certbot..."
    apt update
    apt install -y certbot python3-certbot-nginx
fi

# Try to create/renew SSL certificate if missing
if [ ! -d "/etc/letsencrypt/live/$DOMAIN" ]; then
    echo "SSL certificate not found for $DOMAIN."
    echo "Requesting certificate via certbot..."
    if ! certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "admin@luplive.com" --redirect; then
        echo "Warning: certbot failed."
        echo "HTTPS may not work until DNS and certbot are fixed."
        echo "Run manually:"
        echo "  certbot --nginx -d $DOMAIN"
    fi
else
    echo "SSL certificate already exists for $DOMAIN."
fi

echo ""
echo "================================"
echo "Setup Complete!"
echo "================================"
echo "Canonical URL: https://$DOMAIN"
echo "HTTP/IP redirect target: https://$DOMAIN"
echo "Current server IP: $SERVER_IP"
echo ""
echo "Useful commands:"
echo "  nginx -t"
echo "  systemctl reload nginx"
echo "  certbot renew --dry-run"
echo "  pm2 list"
echo "================================"
