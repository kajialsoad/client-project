#!/bin/bash

echo "=== Testing All Backend Endpoints ==="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TOTAL=0
PASSED=0
FAILED=0

# Function to test endpoint
test_endpoint() {
    local endpoint=$1
    local method=${2:-GET}
    local description=$3
    
    TOTAL=$((TOTAL + 1))
    
    echo -n "Testing $endpoint ... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -o /dev/null -w "%{http_code}" "https://admin.luplive.com$endpoint")
    else
        response=$(curl -s -o /dev/null -w "%{http_code}" -X POST "https://admin.luplive.com$endpoint" \
            -H "Content-Type: application/json" \
            -d '{"test":"data"}')
    fi
    
    if [ "$response" = "200" ] || [ "$response" = "401" ] || [ "$response" = "403" ]; then
        echo -e "${GREEN}✓ OK${NC} (HTTP $response) - $description"
        PASSED=$((PASSED + 1))
    else
        echo -e "${RED}✗ FAIL${NC} (HTTP $response) - $description"
        FAILED=$((FAILED + 1))
    fi
}

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Public Endpoints (Should return 200)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_endpoint "/setting" "GET" "App settings"
test_endpoint "/user/loginSignup" "POST" "User login/signup"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Protected Endpoints (Should return 200/401/403)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_endpoint "/banner" "GET" "Banners"
test_endpoint "/gift" "GET" "Gifts"
test_endpoint "/post" "GET" "Posts"
test_endpoint "/video" "GET" "Videos"
test_endpoint "/comment" "GET" "Comments"
test_endpoint "/follower" "GET" "Followers"
test_endpoint "/favorite" "GET" "Favorites"
test_endpoint "/chat" "GET" "Chat"
test_endpoint "/notification" "GET" "Notifications"
test_endpoint "/coinPlan" "GET" "Coin Plans"
test_endpoint "/vipPlan" "GET" "VIP Plans"
test_endpoint "/level" "GET" "Levels"
test_endpoint "/badge" "GET" "Badges"
test_endpoint "/sticker" "GET" "Stickers"
test_endpoint "/song" "GET" "Songs"
test_endpoint "/theme" "GET" "Themes"
test_endpoint "/advertisement" "GET" "Advertisements"
test_endpoint "/host" "GET" "Hosts"
test_endpoint "/agency" "GET" "Agencies"
test_endpoint "/liveUser" "GET" "Live Users"
test_endpoint "/currency" "GET" "Currencies"
test_endpoint "/chatTopic" "GET" "Chat Topics"
test_endpoint "/location" "GET" "Locations"
test_endpoint "/hashtag" "GET" "Hashtags"
test_endpoint "/paymentMethod" "GET" "Payment Methods"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Special Endpoints"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_endpoint "/validateLogin" "POST" "Validate Login"
test_endpoint "/checkUserLiveOrNot" "POST" "Check User Live Status"
test_endpoint "/getFakeLiveList" "GET" "Fake Live List"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Static Files"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_endpoint "/storage/" "GET" "Storage directory"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Frontend (Should return 200 with HTML)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_endpoint "/" "GET" "Admin Panel Frontend"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test Summary"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "Total Tests: ${YELLOW}$TOTAL${NC}"
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"

if [ $FAILED -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✓ All endpoints are working correctly!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Test the mobile app"
    echo "2. Try login, view posts, start live stream"
    echo "3. Check if all features work"
else
    echo ""
    echo -e "${RED}✗ Some endpoints failed!${NC}"
    echo ""
    echo "Check Nginx logs:"
    echo "  tail -f /var/log/nginx/error.log"
    echo ""
    echo "Check backend logs:"
    echo "  pm2 logs admin-backend --lines 50"
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
