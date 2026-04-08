#!/bin/bash

# Security Fix Script for LupLive VPS
# Date: April 7, 2026
# This script helps you secure your Hostinger VPS

echo "=========================================="
echo "LupLive VPS Security Fix Script"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored messages
print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    print_error "Please run as root (use: sudo bash security-fix.sh)"
    exit 1
fi

echo ""
print_warning "This script will help you secure your VPS"
print_warning "Please read each step carefully before proceeding"
echo ""

# Step 1: MongoDB Password Change
echo "=========================================="
echo "Step 1: MongoDB Password Change"
echo "=========================================="
echo ""
print_info "Current MongoDB password is: dbadmin123"
print_warning "This password has been exposed and MUST be changed"
echo ""
read -p "Do you want to change MongoDB password now? (y/n): " change_mongo_pass

if [ "$change_mongo_pass" = "y" ]; then
    echo ""
    print_info "Generating a strong random password..."
    NEW_MONGO_PASS=$(openssl rand -base64 24 | tr -d "=+/" | cut -c1-20)
    echo ""
    print_success "Generated password: $NEW_MONGO_PASS"
    echo ""
    print_warning "IMPORTANT: Save this password in a secure place!"
    echo ""
    read -p "Press Enter to continue with password change..."
    
    # Change MongoDB password
    print_info "Changing MongoDB password..."
    mongosh -u admin -p dbadmin123 --authenticationDatabase admin --eval "db.getSiblingDB('admin').changeUserPassword('admin', '$NEW_MONGO_PASS')" > /dev/null 2>&1
    
    if [ $? -eq 0 ]; then
        print_success "MongoDB password changed successfully!"
        
        # Update .env file
        print_info "Updating backend .env file..."
        ENV_FILE="/var/www/Lup/admin/backend/.env"
        
        if [ -f "$ENV_FILE" ]; then
            # Backup old .env
            cp "$ENV_FILE" "$ENV_FILE.backup.$(date +%Y%m%d_%H%M%S)"
            
            # Update MongoDB URI
            sed -i "s|mongodb://admin:[^@]*@|mongodb://admin:$NEW_MONGO_PASS@|g" "$ENV_FILE"
            print_success ".env file updated"
        else
            print_warning ".env file not found, creating new one..."
            cat > "$ENV_FILE" << EOF
NODE_ENV=production
MONGODB_URI=mongodb://admin:$NEW_MONGO_PASS@72.61.242.35:27017/luplive?authSource=admin
PORT=5000
BASE_URL=https://admin.luplive.com/
PROJECT_NAME=LupLive
EMAIL=LupLive@luplive.com
JWT_SECRET=BS67Rfb0Tf
SECRET_KEY=BS67Rfb0Tf
AGENCY_PATH=https://agency.luplive.com/
HOST_PATH=https://host.luplive.com/
EOF
            print_success ".env file created"
        fi
        
        # Restart backend
        print_info "Restarting admin backend..."
        pm2 restart admin-backend > /dev/null 2>&1
        sleep 3
        
        # Check if backend is running
        if pm2 list | grep -q "admin-backend.*online"; then
            print_success "Backend restarted successfully!"
        else
            print_error "Backend restart failed! Check logs: pm2 logs admin-backend"
        fi
        
        echo ""
        print_success "MongoDB password change completed!"
        print_warning "New password: $NEW_MONGO_PASS"
        print_warning "Update this password in your local .env file too!"
        echo ""
    else
        print_error "Failed to change MongoDB password"
        print_info "You can change it manually using:"
        echo "  mongosh -u admin -p dbadmin123 --authenticationDatabase admin"
        echo "  use admin"
        echo "  db.changeUserPassword('admin', 'YOUR_NEW_PASSWORD')"
    fi
else
    print_warning "Skipping MongoDB password change"
    print_warning "IMPORTANT: Change it manually as soon as possible!"
fi

# Step 2: MongoDB Port Security
echo ""
echo "=========================================="
echo "Step 2: MongoDB Port Security"
echo "=========================================="
echo ""
print_info "Currently MongoDB port 27017 is open to all IPs"
print_warning "This is a security risk!"
echo ""
echo "Options:"
echo "1. Restrict to specific IP (Recommended if you need remote access)"
echo "2. Restrict to localhost only (If you don't need remote access)"
echo "3. Skip (Not recommended)"
echo ""
read -p "Choose option (1/2/3): " mongo_port_option

if [ "$mongo_port_option" = "1" ]; then
    echo ""
    read -p "Enter your local IP address (e.g., 103.45.67.89): " local_ip
    
    if [ -n "$local_ip" ]; then
        print_info "Restricting MongoDB port to IP: $local_ip"
        
        # Remove old rule
        ufw delete allow 27017 > /dev/null 2>&1
        
        # Add new rule
        ufw allow from $local_ip to any port 27017 > /dev/null 2>&1
        ufw reload > /dev/null 2>&1
        
        print_success "MongoDB port restricted to $local_ip"
        print_info "If you need to add more IPs later, use:"
        echo "  sudo ufw allow from YOUR_IP to any port 27017"
    else
        print_error "Invalid IP address"
    fi
    
elif [ "$mongo_port_option" = "2" ]; then
    print_info "Restricting MongoDB to localhost only..."
    
    # Update MongoDB config
    sed -i 's/bindIp: 0.0.0.0/bindIp: 127.0.0.1/' /etc/mongod.conf
    
    # Remove firewall rule
    ufw delete allow 27017 > /dev/null 2>&1
    ufw reload > /dev/null 2>&1
    
    # Restart MongoDB
    systemctl restart mongod
    
    print_success "MongoDB restricted to localhost"
    print_warning "You won't be able to connect from your local machine anymore"
    
else
    print_warning "Skipping MongoDB port security"
fi

# Step 3: JWT Secret Key
echo ""
echo "=========================================="
echo "Step 3: JWT Secret Key"
echo "=========================================="
echo ""
print_info "Current JWT secret is weak: BS67Rfb0Tf"
print_warning "Changing this will log out all users"
echo ""
read -p "Do you want to generate a new JWT secret? (y/n): " change_jwt

if [ "$change_jwt" = "y" ]; then
    NEW_JWT_SECRET=$(openssl rand -base64 32)
    
    print_info "Updating JWT secret in .env file..."
    ENV_FILE="/var/www/Lup/admin/backend/.env"
    
    if [ -f "$ENV_FILE" ]; then
        sed -i "s|JWT_SECRET=.*|JWT_SECRET=$NEW_JWT_SECRET|g" "$ENV_FILE"
        sed -i "s|SECRET_KEY=.*|SECRET_KEY=$NEW_JWT_SECRET|g" "$ENV_FILE"
        
        print_success "JWT secret updated"
        print_info "New JWT secret: $NEW_JWT_SECRET"
        
        # Restart backend
        print_info "Restarting backend..."
        pm2 restart admin-backend > /dev/null 2>&1
        sleep 3
        
        print_success "Backend restarted"
        print_warning "All users will need to login again"
    else
        print_error ".env file not found"
    fi
else
    print_warning "Skipping JWT secret change"
fi

# Step 4: Firewall Status
echo ""
echo "=========================================="
echo "Step 4: Firewall Status"
echo "=========================================="
echo ""
print_info "Current firewall rules:"
ufw status numbered
echo ""

# Step 5: System Updates
echo ""
echo "=========================================="
echo "Step 5: System Updates"
echo "=========================================="
echo ""
read -p "Do you want to update system packages? (y/n): " update_system

if [ "$update_system" = "y" ]; then
    print_info "Updating system packages..."
    apt update > /dev/null 2>&1
    apt upgrade -y > /dev/null 2>&1
    print_success "System updated"
else
    print_warning "Skipping system updates"
fi

# Summary
echo ""
echo "=========================================="
echo "Security Fix Summary"
echo "=========================================="
echo ""

if [ "$change_mongo_pass" = "y" ]; then
    print_success "✓ MongoDB password changed"
    print_warning "  New password: $NEW_MONGO_PASS"
    print_warning "  Update your local .env file!"
else
    print_error "✗ MongoDB password NOT changed (CRITICAL)"
fi

if [ "$mongo_port_option" = "1" ] || [ "$mongo_port_option" = "2" ]; then
    print_success "✓ MongoDB port secured"
else
    print_error "✗ MongoDB port still open to all IPs (HIGH RISK)"
fi

if [ "$change_jwt" = "y" ]; then
    print_success "✓ JWT secret changed"
else
    print_warning "✗ JWT secret not changed (Recommended)"
fi

echo ""
print_info "For more security recommendations, see: SECURITY-RECOMMENDATIONS.md"
echo ""
print_success "Security fix script completed!"
echo ""

# Check backend status
print_info "Checking backend status..."
pm2 list | grep admin-backend

echo ""
print_info "To view backend logs: pm2 logs admin-backend"
echo ""

