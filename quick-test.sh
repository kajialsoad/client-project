#!/bin/bash

echo "=== Quick Backend Test ==="
echo ""

# Test 1: Settings (Public)
echo "1. Testing /setting (Public endpoint)..."
curl -s https://admin.luplive.com/setting | jq -r '.status' 2>/dev/null
echo ""

# Test 2: Login (Public)
echo "2. Testing /user/loginSignup (Public endpoint)..."
curl -s -X POST https://admin.luplive.com/user/loginSignup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","identity":"test","loginType":2,"age":18,"country":"BD","ip":"1.1.1.1","fcmToken":"t"}' \
  | jq -r '.status' 2>/dev/null
echo ""

# Test 3: Banner (Protected - should return JSON)
echo "3. Testing /banner (Protected endpoint)..."
response=$(curl -s https://admin.luplive.com/banner)
if echo "$response" | grep -q "status"; then
    echo "✓ Returns JSON (correct)"
else
    echo "✗ Returns HTML (incorrect - still routing to frontend)"
fi
echo ""

# Test 4: Gift (Protected - should return JSON)
echo "4. Testing /gift (Protected endpoint)..."
response=$(curl -s https://admin.luplive.com/gift)
if echo "$response" | grep -q "status"; then
    echo "✓ Returns JSON (correct)"
else
    echo "✗ Returns HTML (incorrect)"
fi
echo ""

# Test 5: VIP Plan (Protected - should return JSON)
echo "5. Testing /vipPlan (Protected endpoint)..."
response=$(curl -s https://admin.luplive.com/vipPlan)
if echo "$response" | grep -q "status"; then
    echo "✓ Returns JSON (correct)"
else
    echo "✗ Returns HTML (incorrect)"
fi
echo ""

# Test 6: Frontend (Should return HTML)
echo "6. Testing / (Frontend)..."
response=$(curl -s https://admin.luplive.com/)
if echo "$response" | grep -q "<html"; then
    echo "✓ Returns HTML (correct)"
else
    echo "✗ Does not return HTML (incorrect)"
fi
echo ""

echo "=== Test Complete ==="
echo ""
echo "If all tests show ✓, the configuration is correct!"
echo "Now test the mobile app."
