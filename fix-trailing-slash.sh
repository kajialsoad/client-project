#!/bin/bash

echo "=== Fixing Trailing Slash Issue in Nginx ==="
echo ""

# Backup
echo "1. Creating backup..."
cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup-trailing-fix

# Fix the configuration
echo "2. Fixing Nginx configuration..."

python3 << 'ENDPYTHON'
import re

# Read current config
with open('/etc/nginx/sites-available/default', 'r') as f:
    content = f.read()

# Find and replace location blocks with trailing slash
# Change: location /gift/ { to location /gift {
# And: proxy_pass http://localhost:5000/gift/; to proxy_pass http://localhost:5000/gift;

routes_to_fix = [
    'gift', 'post', 'video', 'comment', 'follower', 'favorite', 'block',
    'chat', 'complain', 'notification', 'redeem', 'purchase', 'wallet',
    'coinPlan', 'vipPlan', 'level', 'badge', 'sticker', 'song', 'theme',
    'advertisement', 'report', 'host', 'agency', 'liveUser', 'history',
    'currency', 'dashboard', 'chatTopic', 'svga', 'getStreamingSummary',
    'reaction', 'giftCategory', 'fakeComment', 'location', 'hashtag',
    'paymentMethod', 'gameAdminCoin', 'pkGiftHistory', 'coinSeller',
    'coinSellerHistory', 'hostRequest', 'commission', 'hostSettlement',
    'agencySettlement', 'agencyRedeem', 'accessRole', 'staff', 'auditHistory',
    'admin', 'tag', 'live', 'user'
]

for route in routes_to_fix:
    # Fix location directive (remove trailing slash)
    content = re.sub(
        rf'location /{route}/ {{',
        f'location /{route} {{',
        content
    )
    
    # Fix proxy_pass (remove trailing slash)
    content = re.sub(
        rf'proxy_pass http://localhost:5000/{route}/;',
        f'proxy_pass http://localhost:5000/{route};',
        content
    )

# Special case for socket.io and storage (keep trailing slash)
# These are already correct

# Write fixed config
with open('/etc/nginx/sites-available/default', 'w') as f:
    f.write(content)

print("✅ Nginx configuration fixed!")
ENDPYTHON

echo ""
echo "3. Testing Nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    echo ""
    echo "4. Restarting Nginx..."
    systemctl restart nginx
    
    echo ""
    echo "5. Quick test..."
    echo ""
    
    echo "Testing /gift..."
    response=$(curl -s https://admin.luplive.com/gift)
    if echo "$response" | grep -q "status"; then
        echo "✓ /gift returns JSON"
    else
        echo "✗ /gift still returns HTML"
    fi
    
    echo ""
    echo "Testing /vipPlan..."
    response=$(curl -s https://admin.luplive.com/vipPlan)
    if echo "$response" | grep -q "status"; then
        echo "✓ /vipPlan returns JSON"
    else
        echo "✗ /vipPlan still returns HTML"
    fi
    
    echo ""
    echo "=== Fix Applied Successfully! ==="
    echo ""
    echo "Run full test: bash test-all-endpoints.sh"
    
else
    echo ""
    echo "❌ Nginx configuration test failed!"
    echo "Restoring backup..."
    cp /etc/nginx/sites-available/default.backup-trailing-fix /etc/nginx/sites-available/default
    systemctl restart nginx
    echo "Backup restored."
fi
