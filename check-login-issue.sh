#!/bin/bash

echo "=== Checking Login Issue ==="
echo ""

echo "1. Testing /user/loginSignup endpoint..."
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
  -s

echo ""
echo "2. Testing /setting endpoint..."
curl -s https://admin.luplive.com/setting | jq '.status, .setting.isAppActive' 2>/dev/null || echo "Failed to parse JSON"

echo ""
echo "3. Checking if backend is running..."
curl -s http://localhost:5000/setting | jq '.status' 2>/dev/null || echo "Backend not responding"

echo ""
echo "=== Done ==="
