#!/bin/bash

# Quick Deployment Script for Admin Panel
# Usage: bash quick-deploy.sh

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting Quick Deployment...${NC}"

# Navigate to project directory
cd /var/www/Lup || exit

# Pull latest code
echo -e "${YELLOW}📥 Pulling latest code from GitHub...${NC}"
git pull origin master

# Build admin frontend
echo -e "${YELLOW}🔨 Building admin frontend...${NC}"
cd admin/frontend
npm run build

# Copy build files
echo -e "${YELLOW}📦 Copying build files...${NC}"
cp -r build/* ../backend/public/

# Restart admin backend
echo -e "${YELLOW}🔄 Restarting admin backend...${NC}"
pm2 restart admin-backend

echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo -e "${GREEN}🌐 Visit: https://admin.luplive.com${NC}"
