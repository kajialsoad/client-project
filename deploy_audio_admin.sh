#!/bin/bash

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🎵 Audio Room Admin Permission System Deployment"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Step 1: Git add and commit
echo "📝 Step 1: Committing changes..."
git add .
git commit -m "feat: Audio Room Admin Permission System - Music controls and real-time updates"

if [ $? -ne 0 ]; then
    echo "⚠️  No changes to commit or commit failed"
fi

# Step 2: Push to server
echo ""
echo "📤 Step 2: Pushing to server..."
git push origin lupliveas-source-only

if [ $? -ne 0 ]; then
    echo "❌ Git push failed!"
    exit 1
fi

echo "✅ Code pushed successfully!"

# Step 3: Deploy backend
echo ""
echo "🚀 Step 3: Deploying backend..."
node deploy/deploy_backend_only.js

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✅ DEPLOYMENT COMPLETE!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Changes deployed:"
echo "  ✓ Backend socket handler (adminPermissionUpdate)"
echo "  ✓ Music permission system"
echo "  ✓ Real-time permission updates"
echo ""
echo "🧪 Test the changes:"
echo "  1. Open audio room as Host"
echo "  2. Set someone as Admin with music permission"
echo "  3. Admin should see music button"
echo "  4. Remove music permission"
echo "  5. Music button should disappear"
echo ""
