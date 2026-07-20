#!/bin/bash

echo "================================"
echo "Project Setup Script"
echo "================================"

# Set project directory (change this to your actual project path)
PROJECT_DIR="/var/www/myproject"

if [ ! -d "$PROJECT_DIR" ]; then
    echo "Error: Project directory not found at $PROJECT_DIR"
    echo "Please upload your project first or update PROJECT_DIR variable"
    exit 1
fi

echo "Project found at: $PROJECT_DIR"
echo ""

# Setup Admin Backend
echo "Setting up Admin Backend..."
cd $PROJECT_DIR/admin/backend
npm install
pm2 start index.js --name "admin-backend"

# Setup Ferry Wheel Backend
echo "Setting up Ferry Wheel Backend..."
cd $PROJECT_DIR/ferrywheel/backend
npm install
pm2 start index.js --name "ferrywheel-backend"

# Setup Roulette Backend
echo "Setting up Roulette Backend..."
cd $PROJECT_DIR/roulettecasino/backend
npm install
pm2 start index.js --name "roulette-backend"

# Setup Teen Patti Backend
echo "Setting up Teen Patti Backend..."
cd $PROJECT_DIR/teenpatti/backend
npm install
pm2 start index.js --name "teenpatti-backend"

# Setup Agency Backend
echo "Setting up Agency Backend..."
cd $PROJECT_DIR/agency/backend
npm install
pm2 start index.js --name "agency-backend"

# Setup Host Backend
echo "Setting up Host Backend..."
cd $PROJECT_DIR/host/backend
npm install
pm2 start index.js --name "host-backend"

# Setup BD Backend
echo "Setting up BD Backend..."
cd $PROJECT_DIR/bd/backend
npm install
pm2 start index.js --name "bd-backend"

# Setup Coin Seller Backend
echo "Setting up Coin Seller Backend..."
cd $PROJECT_DIR/coinseller/backend
npm install
pm2 start index.js --name "coinseller-backend"

# Setup Reseller Backend
echo "Setting up Reseller Backend..."
cd $PROJECT_DIR/reseller/backend
npm install
pm2 start index.js --name "reseller-backend"

# Save PM2 configuration
echo "Saving PM2 configuration..."
pm2 save
pm2 startup

echo ""
echo "================================"
echo "Building Frontend..."
echo "================================"

# Build Admin Frontend
echo "Building Admin Frontend..."
cd $PROJECT_DIR/admin/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

# Build Ferry Wheel Frontend
echo "Building Ferry Wheel Frontend..."
cd $PROJECT_DIR/ferrywheel/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

# Build Roulette Frontend
echo "Building Roulette Frontend..."
cd $PROJECT_DIR/roulettecasino/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

# Build Teen Patti Frontend
echo "Building Teen Patti Frontend..."
cd $PROJECT_DIR/teenpatti/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

# Build Agency Frontend
echo "Building Agency Frontend..."
cd $PROJECT_DIR/agency/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

# Build Host Frontend
echo "Building Host Frontend..."
cd $PROJECT_DIR/host/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

# Build BD Frontend
echo "Building BD Frontend..."
cd $PROJECT_DIR/bd/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

# Build Coin Seller Frontend
echo "Building Coin Seller Frontend..."
cd $PROJECT_DIR/coinseller/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

# Build Reseller Frontend
echo "Building Reseller Frontend..."
cd $PROJECT_DIR/reseller/frontend
npm install
npm run build
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

echo ""
echo "================================"
echo "Setup completed!"
echo "================================"
echo ""
echo "Running applications:"
pm2 list
echo ""
echo "Next step: Configure Nginx"
echo "Run: bash setup-nginx.sh"
echo "================================"
