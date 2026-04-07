#!/bin/bash

echo "================================"
echo "VPS Deployment Script Starting..."
echo "================================"

# Update system
echo "Step 1: Updating system..."
apt update && apt upgrade -y

# Install Node.js
echo "Step 2: Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install MongoDB
echo "Step 3: Installing MongoDB..."
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-6.0.list
apt update
apt install -y mongodb-org
systemctl start mongod
systemctl enable mongod

# Install PM2
echo "Step 4: Installing PM2..."
npm install -g pm2

# Install Nginx
echo "Step 5: Installing Nginx..."
apt install -y nginx
systemctl start nginx
systemctl enable nginx

# Install Git
echo "Step 6: Installing Git..."
apt install -y git

# Setup Firewall
echo "Step 7: Setting up Firewall..."
ufw allow 22
ufw allow 80
ufw allow 443
echo "y" | ufw enable

echo "================================"
echo "Basic setup completed!"
echo "================================"
echo ""
echo "Next steps:"
echo "1. Upload your project to /var/www/"
echo "2. Run: bash setup-project.sh"
echo "================================"
