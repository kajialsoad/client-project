#!/bin/bash

echo "=== Applying Complete Nginx Fix for Mobile App ==="
echo ""

# Backup current config
echo "1. Creating backup..."
cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup-complete

# Create new comprehensive config using Python
echo "2. Generating new Nginx configuration..."

python3 << 'ENDPYTHON'
# Read current config
with open('/etc/nginx/sites-available/default', 'r') as f:
    lines = f.readlines()

# Find the HTTPS admin server block
in_admin_https = False
admin_start = -1
admin_end = -1
brace_count = 0

for i, line in enumerate(lines):
    if 'server {' in line and i > 5:  # Skip HTTP redirect block
        if in_admin_https:
            brace_count += 1
        else:
            # Check if next few lines contain admin.luplive.com
            for j in range(i, min(i+10, len(lines))):
                if 'server_name admin.luplive.com' in lines[j] and 'ssl' in ''.join(lines[i:j+5]):
                    admin_start = i
                    in_admin_https = True
                    brace_count = 1
                    break
    elif in_admin_https:
        if '{' in line:
            brace_count += 1
        if '}' in line:
            brace_count -= 1
            if brace_count == 0:
                admin_end = i
                break

if admin_start == -1 or admin_end == -1:
    print("❌ Could not find admin HTTPS server block")
    exit(1)

# Extract parts
before_admin = lines[:admin_start]
after_admin = lines[admin_end+1:]

# Build new admin server block
new_admin_block = '''server {
    listen 443 ssl http2;
    server_name admin.luplive.com;
    
    ssl_certificate /etc/letsencrypt/live/admin.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    root /var/www/Lup/admin/backend/public;
    index index.html;
    
    # WebSocket for Socket.IO
    location /socket.io/ {
        proxy_pass http://localhost:5000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    # API routes with /api/ prefix (backward compatibility)
    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Public endpoints (no auth required)
    location /setting {
        proxy_pass http://localhost:5000/setting;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /user/ {
        proxy_pass http://localhost:5000/user/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # All backend API routes (mobile app calls these directly)
    location /banner {
        proxy_pass http://localhost:5000/banner;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /live/ {
        proxy_pass http://localhost:5000/live/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /gift/ {
        proxy_pass http://localhost:5000/gift/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /post/ {
        proxy_pass http://localhost:5000/post/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /video/ {
        proxy_pass http://localhost:5000/video/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /comment/ {
        proxy_pass http://localhost:5000/comment/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /follower/ {
        proxy_pass http://localhost:5000/follower/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /favorite/ {
        proxy_pass http://localhost:5000/favorite/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /block/ {
        proxy_pass http://localhost:5000/block/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /chat/ {
        proxy_pass http://localhost:5000/chat/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /complain/ {
        proxy_pass http://localhost:5000/complain/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /notification/ {
        proxy_pass http://localhost:5000/notification/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /redeem/ {
        proxy_pass http://localhost:5000/redeem/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /purchase/ {
        proxy_pass http://localhost:5000/purchase/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /wallet/ {
        proxy_pass http://localhost:5000/wallet/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /coinPlan/ {
        proxy_pass http://localhost:5000/coinPlan/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /vipPlan/ {
        proxy_pass http://localhost:5000/vipPlan/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /level/ {
        proxy_pass http://localhost:5000/level/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /badge/ {
        proxy_pass http://localhost:5000/badge/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /sticker/ {
        proxy_pass http://localhost:5000/sticker/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /song/ {
        proxy_pass http://localhost:5000/song/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /theme/ {
        proxy_pass http://localhost:5000/theme/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /advertisement/ {
        proxy_pass http://localhost:5000/advertisement/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /report/ {
        proxy_pass http://localhost:5000/report/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /host/ {
        proxy_pass http://localhost:5000/host/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /agency/ {
        proxy_pass http://localhost:5000/agency/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /validateLogin {
        proxy_pass http://localhost:5000/validateLogin;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /checkUserLiveOrNot {
        proxy_pass http://localhost:5000/checkUserLiveOrNot;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /getFakeLiveList {
        proxy_pass http://localhost:5000/getFakeLiveList;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    # Frontend - MUST be last (catch-all)
    location / {
        try_files $uri /index.html;
    }
    
    client_max_body_size 100M;
}
'''

# Write new config
with open('/etc/nginx/sites-available/default', 'w') as f:
    f.writelines(before_admin)
    f.write(new_admin_block)
    f.writelines(after_admin)

print("✅ New Nginx configuration generated successfully!")
ENDPYTHON

echo ""
echo "3. Testing Nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    echo ""
    echo "4. Restarting Nginx..."
    systemctl restart nginx
    
    echo ""
    echo "5. Testing endpoints..."
    echo ""
    echo "Testing /setting..."
    curl -s https://admin.luplive.com/setting | jq '.status' 2>/dev/null || echo "Failed"
    
    echo ""
    echo "Testing /user/loginSignup..."
    curl -s -X POST https://admin.luplive.com/user/loginSignup \
      -H "Content-Type: application/json" \
      -d '{"email":"test@test.com","identity":"test","loginType":2,"age":18,"country":"BD","ip":"1.1.1.1","fcmToken":"t"}' \
      | jq '.status' 2>/dev/null || echo "Failed"
    
    echo ""
    echo "Testing /banner..."
    curl -s https://admin.luplive.com/banner | head -1
    
    echo ""
    echo "=== Fix Applied Successfully! ==="
    echo ""
    echo "Now test the mobile app:"
    echo "1. Uninstall the app completely"
    echo "2. Reinstall the app"
    echo "3. Login and test all features"
    echo ""
else
    echo ""
    echo "❌ Nginx configuration test failed!"
    echo "Restoring backup..."
    cp /etc/nginx/sites-available/default.backup-complete /etc/nginx/sites-available/default
    systemctl restart nginx
    echo "Backup restored."
fi
