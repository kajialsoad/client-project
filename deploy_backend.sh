#!/bin/bash

# Backend Deployment Script
# Usage: bash deploy_backend.sh "commit message"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}==================================${NC}"
echo -e "${GREEN}🚀 Backend Deployment Script${NC}"
echo -e "${GREEN}==================================${NC}"
echo ""

# Check if commit message provided
if [ -z "$1" ]; then
    echo -e "${RED}❌ Error: Commit message required${NC}"
    echo "Usage: bash deploy_backend.sh \"your commit message\""
    exit 1
fi

COMMIT_MSG="$1"

# Step 1: Git add, commit, push
echo -e "${YELLOW}📝 Step 1: Committing changes...${NC}"
git add .
git commit -m "$COMMIT_MSG"

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Git commit failed${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}📤 Step 2: Pushing to GitHub...${NC}"
git push origin master

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Git push failed${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Code pushed successfully!${NC}"
echo ""

# Step 2: Deploy on server
echo -e "${YELLOW}🌐 Step 3: Deploying on server...${NC}"
echo ""

# Check if Node.js deployment script exists
if [ -f "deploy/deploy_backend_only.js" ]; then
    node deploy/deploy_backend_only.js
else
    echo -e "${RED}❌ Deployment script not found${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}==================================${NC}"
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo -e "${GREEN}==================================${NC}"
echo ""
echo -e "${GREEN}🌐 Admin Panel: https://admin.luplive.com${NC}"
echo ""
