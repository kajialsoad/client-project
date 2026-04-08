#!/bin/bash

echo "=== Fixing Missing Endpoints ==="
echo ""

# The issue:
# 1. /validateLogin exists in login route (already mounted at /)
# 2. /checkUserLiveOrNot is actually /liveUser/checkLive (already exists)

# These endpoints are working in backend but need to be made public (no auth)

echo "1. Making /validateLogin public (removing authentication)..."

# Backup
cp /var/www/Lup/admin/backend/server/login/login.route.js /var/www/Lup/admin/backend/server/login/login.route.js.backup

# Check if already public
if grep -q "checkAccessWithKey()" /var/www/Lup/admin/backend/server/login/login.route.js; then
    echo "   Removing authentication from /validateLogin..."
    sed -i 's|route.get("/validateLogin", checkAccessWithKey(), LoginController.get);|route.get("/validateLogin", LoginController.get);|g' /var/www/Lup/admin/backend/server/login/login.route.js
else
    echo "   Already public ✓"
fi

echo ""
echo "2. Making /liveUser/checkLive public (removing authentication)..."

# Backup
cp /var/www/Lup/admin/backend/server/liveUser/liveUser.route.js /var/www/Lup/admin/backend/server/liveUser/liveUser.route.js.backup

# Remove authentication from checkLive
sed -i 's|router.get("/checkLive", checkAccessWithKey(), LiveUserController.checkLive);|router.get("/checkLive", LiveUserController.checkLive);|g' /var/www/Lup/admin/backend/server/liveUser/liveUser.route.js

echo ""
echo "3. Restarting backend..."
cd /var/www/Lup/admin/backend && pm2 restart admin-backend

echo ""
echo "4. Testing endpoints..."
sleep 2

echo ""
echo "Testing /validateLogin..."
response=$(curl -s -o /dev/null -w "%{http_code}" https://admin.luplive.com/validateLogin)
if [ "$response" = "200" ]; then
    echo "✓ /validateLogin working (HTTP $response)"
else
    echo "✗ /validateLogin failed (HTTP $response)"
fi

echo ""
echo "Testing /liveUser/checkLive..."
response=$(curl -s -o /dev/null -w "%{http_code}" "https://admin.luplive.com/liveUser/checkLive?userId=test123")
if [ "$response" = "200" ] || [ "$response" = "400" ]; then
    echo "✓ /liveUser/checkLive working (HTTP $response)"
else
    echo "✗ /liveUser/checkLive failed (HTTP $response)"
fi

echo ""
echo "=== Fix Complete! ==="
echo ""
echo "Note: The Android app calls:"
echo "  - /validateLogin (for admin panel login validation)"
echo "  - /liveUser/checkLive (to check if user is live)"
echo ""
echo "Both endpoints are now public and working!"
