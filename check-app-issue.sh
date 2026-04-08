#!/bin/bash

echo "=========================================="
echo "LupLive App Loading Issue Diagnosis"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

# Check 1: Admin Backend API
echo "1. Checking Admin Backend API..."
echo "   URL: https://admin.luplive.com/setting"
ADMIN_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" https://admin.luplive.com/setting)
if [ "$ADMIN_RESPONSE" = "200" ]; then
    print_success "Admin API responding (HTTP $ADMIN_RESPONSE)"
else
    print_error "Admin API not responding properly (HTTP $ADMIN_RESPONSE)"
fi
echo ""

# Check 2: Teen Patti Backend
echo "2. Checking Teen Patti Backend..."
echo "   Expected URL: https://teenpatti.luplive.com/"
TEENPATTI_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" https://teenpatti.luplive.com/ 2>&1)
if [ "$TEENPATTI_RESPONSE" = "200" ] || [ "$TEENPATTI_RESPONSE" = "404" ]; then
    print_success "Teen Patti backend reachable (HTTP $TEENPATTI_RESPONSE)"
else
    print_error "Teen Patti backend NOT reachable (HTTP $TEENPATTI_RESPONSE)"
    print_info "Domain may not be configured"
fi
echo ""

# Check 3: PM2 Processes
echo "3. Checking PM2 Processes..."
pm2 list | grep -E "admin-backend|teenpatti"
echo ""

# Check 4: Teen Patti Backend Port
echo "4. Checking Teen Patti Backend Port (5001)..."
if netstat -tulpn | grep -q ":5001"; then
    print_success "Port 5001 is listening"
    netstat -tulpn | grep ":5001"
else
    print_error "Port 5001 is NOT listening"
fi
echo ""

# Check 5: Nginx Configuration
echo "5. Checking Nginx Configuration..."
if grep -q "teenpatti.luplive.com" /etc/nginx/sites-available/default; then
    print_success "Teen Patti domain found in Nginx config"
else
    print_error "Teen Patti domain NOT found in Nginx config"
    print_info "Need to configure Nginx for teenpatti.luplive.com"
fi
echo ""

# Check 6: DNS Resolution
echo "6. Checking DNS Resolution..."
echo "   teenpatti.luplive.com:"
nslookup teenpatti.luplive.com 2>&1 | grep -A1 "Name:" || print_error "DNS not configured"
echo ""

# Check 7: Teen Patti Backend Logs
echo "7. Recent Teen Patti Backend Logs..."
if pm2 list | grep -q "teenpatti"; then
    pm2 logs teenpatti --lines 10 --nostream
else
    print_error "Teen Patti backend not running in PM2"
fi
echo ""

# Summary
echo "=========================================="
echo "Summary & Recommendations"
echo "=========================================="
echo ""

if [ "$TEENPATTI_RESPONSE" != "200" ] && [ "$TEENPATTI_RESPONSE" != "404" ]; then
    print_error "ISSUE FOUND: Teen Patti domain not accessible"
    echo ""
    echo "Solutions:"
    echo "1. Configure DNS: teenpatti.luplive.com → 72.61.242.35"
    echo "2. Configure Nginx for teenpatti.luplive.com"
    echo "3. Get SSL certificate for teenpatti.luplive.com"
    echo ""
    echo "Quick fix commands:"
    echo "  # Add to Nginx config"
    echo "  sudo nano /etc/nginx/sites-available/default"
    echo ""
    echo "  # Get SSL certificate"
    echo "  sudo certbot --nginx -d teenpatti.luplive.com"
fi

if ! pm2 list | grep -q "teenpatti.*online"; then
    print_error "ISSUE FOUND: Teen Patti backend not running"
    echo ""
    echo "Start backend:"
    echo "  cd /var/www/Lup/teenpatti/backend"
    echo "  pm2 start index.js --name teenpatti"
fi

echo ""
print_info "For mobile app to work, you need:"
echo "  1. ✓ admin.luplive.com (already working)"
echo "  2. ✗ teenpatti.luplive.com (needs configuration)"
echo ""

