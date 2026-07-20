#!/bin/bash

# LupLive All Services Runner for Git Bash / Linux / macOS
echo "==================================================="
echo "            LupLive All Services Runner"
echo "==================================================="
echo ""

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "[+] Starting Backend (Port 5000)..."
cd "$SCRIPT_DIR/../admin/backend" && npm start &

echo "[+] Starting Admin Panel Frontend (Port 5001)..."
cd "$SCRIPT_DIR/../admin/frontend" && npm start &

echo "[+] Starting Host Frontend (Port 3000)..."
cd "$SCRIPT_DIR/../host/frontend" && BROWSER=none npm start &

echo "[+] Starting Agency Frontend (Port 5002)..."
cd "$SCRIPT_DIR/../agency/frontend" && npm start &

echo "[+] Starting BD Frontend (Port 5005)..."
cd "$SCRIPT_DIR/../bd/frontend" && npm start &

echo "[+] Starting Coin Seller Frontend (Port 5006)..."
cd "$SCRIPT_DIR/../coinseller/frontend" && npm start &

echo "[+] Starting Reseller Frontend (Port 5007)..."
cd "$SCRIPT_DIR/../reseller/frontend" && npm start &

echo ""
echo "==================================================="
echo "[SUCCESS] All 7 services are running in background!"
echo "Press Ctrl+C to exit and stop all services."
echo "==================================================="
echo ""

# Keep running in foreground
wait
