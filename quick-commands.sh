#!/bin/bash

# Quick Commands for VPS Management
# Run: bash quick-commands.sh [command]

case "$1" in
    "status")
        echo "=== PM2 Apps Status ==="
        pm2 list
        echo ""
        echo "=== MongoDB Status ==="
        systemctl status mongod --no-pager
        echo ""
        echo "=== Nginx Status ==="
        systemctl status nginx --no-pager
        ;;
    
    "restart")
        echo "Restarting all services..."
        pm2 restart all
        systemctl restart nginx
        echo "Done!"
        ;;
    
    "logs")
        pm2 logs
        ;;
    
    "stop")
        echo "Stopping all services..."
        pm2 stop all
        systemctl stop nginx
        echo "Done!"
        ;;
    
    "start")
        echo "Starting all services..."
        pm2 start all
        systemctl start nginx
        echo "Done!"
        ;;
    
    "update")
        echo "Updating project..."
        cd /var/www/myproject
        git pull
        bash /root/setup-project.sh
        pm2 restart all
        echo "Done!"
        ;;
    
    *)
        echo "Usage: bash quick-commands.sh [command]"
        echo ""
        echo "Available commands:"
        echo "  status   - Show status of all services"
        echo "  restart  - Restart all services"
        echo "  logs     - Show PM2 logs"
        echo "  stop     - Stop all services"
        echo "  start    - Start all services"
        echo "  update   - Pull latest code and restart"
        ;;
esac
