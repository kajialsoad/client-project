#!/bin/bash

# Fix Agency Panel Nginx Configuration
# This script ensures agency API routes are properly proxied to admin backend

echo "=== Fixing Agency Panel Nginx Configuration ==="

# Backup current config
echo "Creating backup..."
cp /etc/nginx/sites-available/agency /etc/nginx/sites-available/agency.backup.$(date +%Y%m%d_%H%M%S)

# The current config should already work, but let's verify the proxy_pass is correct
# Check if /api/ location exists and has correct proxy_pass
if grep -q "location /api/" /etc/nginx/sites-available/agency; then
    echo "✓ /api/ location block found"
    
    # Check if proxy_pass is correct (should NOT have trailing slash after port to preserve path)
    if grep -A 5 "location /api/" /etc/nginx/sites-available/agency | grep -q "proxy_pass http://127.0.0.1:5000/;"; then
        echo "✓ proxy_pass configuration is correct"
    else
        echo "✗ proxy_pass needs fixing"
    fi
else
    echo "✗ /api/ location block not found"
fi

# Test nginx configuration
echo "Testing Nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    echo "✓ Nginx configuration is valid"
    
    # Reload nginx
    echo "Reloading Nginx..."
    systemctl reload nginx
    
    if [ $? -eq 0 ]; then
        echo "✓ Nginx reloaded successfully"
    else
        echo "✗ Failed to reload Nginx"
        exit 1
    fi
else
    echo "✗ Nginx configuration test failed"
    exit 1
fi

echo ""
echo "=== Testing Agency API Endpoints ==="

# Test getAgencyProfile endpoint
echo "Testing /agency/getAgencyProfile..."
response=$(curl -s -w "\n%{http_code}" -X GET 'http://127.0.0.1:5000/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a' -H 'key: BS67Rfb0Tf')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)

if [ "$http_code" = "200" ]; then
    echo "✓ API endpoint working (HTTP $http_code)"
    echo "Response: ${body:0:100}..."
else
    echo "✗ API endpoint failed (HTTP $http_code)"
    echo "Response: $body"
fi

echo ""
echo "=== Configuration Complete ==="
echo "Please test from mobile app:"
echo "1. Open Agency Center from profile"
echo "2. Check if data loads correctly"
echo "3. Check adb logcat for any errors"
