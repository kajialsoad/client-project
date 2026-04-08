#!/bin/bash

echo "=== Fixing Duplicate Routes in route.js ==="
echo ""

# Backup
echo "1. Creating backup..."
cp /var/www/Lup/admin/backend/route.js /var/www/Lup/admin/backend/route.js.backup-duplicate

# Show duplicates before fix
echo ""
echo "2. Checking for duplicate lines..."
echo "   Duplicate StaffRoute lines:"
grep -n "StaffRoute" /var/www/Lup/admin/backend/route.js

# Fix duplicates
echo ""
echo "3. Removing duplicate lines..."
cd /var/www/Lup/admin/backend
awk '!seen[$0]++' route.js.backup-duplicate > route.js

# Verify fix
echo ""
echo "4. Verifying fix..."
echo "   StaffRoute lines after fix:"
grep -n "StaffRoute" /var/www/Lup/admin/backend/route.js

# Check for other potential duplicates
echo ""
echo "5. Checking for other duplicate route definitions..."
grep -E "^const.*Route.*require" /var/www/Lup/admin/backend/route.js | sort | uniq -d

# Restart backend
echo ""
echo "6. Restarting backend..."
cd /var/www/Lup/admin/backend && pm2 restart admin-backend

sleep 2

# Test endpoints
echo ""
echo "7. Testing endpoints..."

echo ""
echo "Testing /staff/login..."
response=$(curl -s -o /dev/null -w "%{http_code}" -X POST https://admin.luplive.com/staff/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}')

if [ "$response" = "200" ]; then
    echo "✓ /staff/login working (HTTP $response)"
else
    echo "✗ /staff/login failed (HTTP $response)"
fi

echo ""
echo "Testing /accessRole/all..."
response=$(curl -s -o /dev/null -w "%{http_code}" https://admin.luplive.com/accessRole/all)

if [ "$response" = "200" ] || [ "$response" = "401" ]; then
    echo "✓ /accessRole/all working (HTTP $response)"
else
    echo "✗ /accessRole/all failed (HTTP $response)"
fi

echo ""
echo "Testing /auditHistory/all..."
response=$(curl -s -o /dev/null -w "%{http_code}" https://admin.luplive.com/auditHistory/all)

if [ "$response" = "200" ] || [ "$response" = "401" ]; then
    echo "✓ /auditHistory/all working (HTTP $response)"
else
    echo "✗ /auditHistory/all failed (HTTP $response)"
fi

echo ""
echo "=== Fix Complete! ==="
echo ""
echo "Summary:"
echo "- Duplicate routes removed from route.js"
echo "- Backend restarted"
echo "- All RBAC endpoints tested"
echo ""
echo "Next steps:"
echo "1. Test staff login in admin panel"
echo "2. Test access role management"
echo "3. Test audit history page"
