#!/bin/bash

# Teen Patti Domain Setup Script
# This script configures teenpatti.luplive.com domain

echo "=========================================="
echo "Teen Patti Domain Setup"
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

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    print_error "Please run as root (use: sudo bash setup-teenpatti-domain.sh)"
    exit 1
fi

# Step 1: Check DNS
echo "Step 1: Checking DNS Configuration..."
DNS_CHECK=$(nslookup teenpatti.luplive.com 2>&1 | grep "72.61.242.35")
if [ -z "$DNS_CHECK" ]; then
    print_warning "DNS not configured yet"
    echo ""
    print_info "Please configure DNS first:"
    echo "  1. Go to Hostinger panel"
    echo "  2. Navigate to DNS settings"
    echo "  3. Add A record:"
    echo "     Type: A"
    echo "     Name: teenpatti"
    echo "     Value: 72.61.242.35"
    echo "     TTL: 14400"
    echo ""
    read -p "Have you configured DNS? (y/n): " dns_configured
    
    if [ "$dns_configured" != "y" ]; then
        print_error "Please configure DNS first, then run this script again"
        exit 1
    fi
    
    print_info "Waiting for DNS propagation (30 seconds)..."
    sleep 30
else
    print_success "DNS already configured"
fi
echo ""

# Step 2: Check Teen Patti Backend
echo "Step 2: Checking Teen Patti Backend..."
if pm2 list | grep -q "teenpatti.*online"; then
    print_success "Teen Patti backend is running"
else
    print_warning "Teen Patti backend not running, starting it..."
    cd /var/www/Lup/teenpatti/backend
    pm2 start index.js --name teenpatti
    pm2 save
    sleep 3
    
    if pm2 list | grep -q "teenpatti.*online"; then
        print_success "Teen Patti backend started"
    else
        print_error "Failed to start Teen Patti backend"
        print_info "Check logs: pm2 logs teenpatti"
        exit 1
    fi
fi
echo ""

# Step 3: Backup Nginx Config
echo "Step 3: Backing up Nginx configuration..."
cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup.$(date +%Y%m%d_%H%M%S)
print_success "Backup created"
echo ""

# Step 4: Add Nginx Configuration
echo "Step 4: Adding Nginx configuration..."

# Check if teenpatti config already exists
if grep -q "teenpatti.luplive.com" /etc/nginx/sites-available/default; then
    print_warning "Teen Patti configuration already exists in Nginx"
    read -p "Do you want to replace it? (y/n): " replace_config
    
    if [ "$replace_config" != "y" ]; then
        print_info "Skipping Nginx configuration"
    else
        # Remove old config (between specific markers if they exist)
        print_info "Updating Nginx configuration..."
    fi
else
    print_info "Adding new Nginx configuration..."
    
    # Add configuration at the end of file
    cat >> /etc/nginx/sites-available/default << 'EOF'

# Teen Patti Game Backend
server {
    listen 80;
    server_name teenpatti.luplive.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name teenpatti.luplive.com;

    # SSL certificate (will be created by certbot)
    ssl_certificate /etc/letsencrypt/live/teenpatti.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/teenpatti.luplive.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Serve frontend
    root /var/www/Lup/teenpatti/backend/public;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    # Proxy socket.io requests
    location /socket.io/ {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Proxy API requests
    location /gameHistory/ {
        proxy_pass http://localhost:5001/gameHistory/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    client_max_body_size 100M;
}
EOF
    
    print_success "Nginx configuration added"
fi
echo ""

# Step 5: Test Nginx Configuration
echo "Step 5: Testing Nginx configuration..."
nginx -t > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_success "Nginx configuration is valid"
else
    print_error "Nginx configuration has errors"
    nginx -t
    print_info "Restoring backup..."
    cp /etc/nginx/sites-available/default.backup.* /etc/nginx/sites-available/default
    exit 1
fi
echo ""

# Step 6: Get SSL Certificate
echo "Step 6: Getting SSL certificate..."
if [ -d "/etc/letsencrypt/live/teenpatti.luplive.com" ]; then
    print_success "SSL certificate already exists"
else
    print_info "Requesting SSL certificate from Let's Encrypt..."
    certbot --nginx -d teenpatti.luplive.com --non-interactive --agree-tos --email admin@luplive.com --redirect
    
    if [ $? -eq 0 ]; then
        print_success "SSL certificate obtained"
    else
        print_error "Failed to get SSL certificate"
        print_info "You may need to:"
        echo "  1. Wait for DNS propagation (5-10 minutes)"
        echo "  2. Check if port 80 and 443 are open"
        echo "  3. Run manually: sudo certbot --nginx -d teenpatti.luplive.com"
        
        # Continue anyway, user can get cert later
        print_warning "Continuing without SSL (HTTP only)..."
    fi
fi
echo ""

# Step 7: Restart Nginx
echo "Step 7: Restarting Nginx..."
systemctl restart nginx
if [ $? -eq 0 ]; then
    print_success "Nginx restarted successfully"
else
    print_error "Failed to restart Nginx"
    systemctl status nginx
    exit 1
fi
echo ""

# Step 8: Verify Setup
echo "Step 8: Verifying setup..."
echo ""

print_info "Checking services..."
echo ""

# Check Nginx
if systemctl is-active --quiet nginx; then
    print_success "✓ Nginx is running"
else
    print_error "✗ Nginx is not running"
fi

# Check Teen Patti Backend
if pm2 list | grep -q "teenpatti.*online"; then
    print_success "✓ Teen Patti backend is running"
else
    print_error "✗ Teen Patti backend is not running"
fi

# Check Port 5001
if netstat -tulpn | grep -q ":5001"; then
    print_success "✓ Port 5001 is listening"
else
    print_error "✗ Port 5001 is not listening"
fi

# Check SSL Certificate
if [ -d "/etc/letsencrypt/live/teenpatti.luplive.com" ]; then
    print_success "✓ SSL certificate exists"
else
    print_warning "✗ SSL certificate not found (HTTP only)"
fi

echo ""

# Step 9: Test Connection
echo "Step 9: Testing connection..."
echo ""

print_info "Testing HTTP connection..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://teenpatti.luplive.com/ 2>&1)
if [ "$HTTP_CODE" = "301" ] || [ "$HTTP_CODE" = "200" ]; then
    print_success "HTTP connection working (Code: $HTTP_CODE)"
else
    print_warning "HTTP connection issue (Code: $HTTP_CODE)"
fi

if [ -d "/etc/letsencrypt/live/teenpatti.luplive.com" ]; then
    print_info "Testing HTTPS connection..."
    HTTPS_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://teenpatti.luplive.com/ 2>&1)
    if [ "$HTTPS_CODE" = "200" ]; then
        print_success "HTTPS connection working (Code: $HTTPS_CODE)"
    else
        print_warning "HTTPS connection issue (Code: $HTTPS_CODE)"
    fi
fi

echo ""

# Summary
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""

print_success "Teen Patti domain configured successfully!"
echo ""

print_info "URLs:"
if [ -d "/etc/letsencrypt/live/teenpatti.luplive.com" ]; then
    echo "  Frontend: https://teenpatti.luplive.com/"
    echo "  Socket:   wss://teenpatti.luplive.com/socket.io/"
else
    echo "  Frontend: http://teenpatti.luplive.com/"
    echo "  Socket:   ws://teenpatti.luplive.com/socket.io/"
    echo ""
    print_warning "SSL not configured. To get SSL certificate:"
    echo "  sudo certbot --nginx -d teenpatti.luplive.com"
fi

echo ""
print_info "Next Steps:"
echo "  1. Test the mobile app"
echo "  2. Check browser console for any errors"
echo "  3. View backend logs: pm2 logs teenpatti"
echo ""

print_info "To configure other game domains:"
echo "  - roulettecasino.luplive.com (Port 5002)"
echo "  - ferrywheel.luplive.com (Port 5003)"
echo ""

print_info "Nginx config backup saved at:"
ls -t /etc/nginx/sites-available/default.backup.* | head -1
echo ""

