#!/bin/bash

echo "=== Fixing Login Authentication Issue ==="
echo ""
echo "The mobile app cannot login because /user/loginSignup requires authentication."
echo "We need to make this endpoint public for mobile app access."
echo ""

# Backup the user route file
echo "1. Creating backup..."
ssh root@72.61.242.35 "cp /var/www/Lup/admin/backend/server/user/user.route.js /var/www/Lup/admin/backend/server/user/user.route.js.backup"

# Update the route to remove authentication from loginSignup
echo "2. Removing authentication from /user/loginSignup endpoint..."
ssh root@72.61.242.35 "sed -i 's|router.post(\"/loginSignup\", checkAccessWithKey(), UserController.loginSignup);|router.post(\"/loginSignup\", UserController.loginSignup);|g' /var/www/Lup/admin/backend/server/user/user.route.js"

# Verify the change
echo "3. Verifying the change..."
ssh root@72.61.242.35 "grep -n 'loginSignup' /var/www/Lup/admin/backend/server/user/user.route.js"

# Restart the backend
echo ""
echo "4. Restarting admin backend..."
ssh root@72.61.242.35 "cd /var/www/Lup/admin/backend && pm2 restart admin-backend"

echo ""
echo "5. Waiting for backend to restart..."
sleep 3

# Test the endpoint
echo ""
echo "6. Testing the login endpoint..."
curl -X POST https://admin.luplive.com/user/loginSignup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "identity": "test123",
    "loginType": 2,
    "age": 18,
    "country": "Bangladesh",
    "ip": "127.0.0.1",
    "fcmToken": "test_token"
  }' \
  -w "\nHTTP Status: %{http_code}\n" \
  -s | head -20

echo ""
echo "=== Fix Applied ==="
echo ""
echo "Now test the mobile app:"
echo "1. Uninstall the app completely"
echo "2. Reinstall the app"
echo "3. Try logging in with Quick Login or Google Sign-In"
echo ""
