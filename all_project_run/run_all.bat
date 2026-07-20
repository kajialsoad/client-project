@echo off
title LupLive Runner
echo ===================================================
echo             LupLive All Services Runner
echo ===================================================
echo.
echo Starting all backend and frontend services...
echo.

echo [+] Starting Backend (Port 5000)...
start "LupLive Backend (5000)" cmd /k "cd /d "%~dp0..\admin\backend" && npm start"

echo [+] Starting Admin Panel Frontend (Port 5001)...
start "LupLive Admin Frontend (5001)" cmd /k "cd /d "%~dp0..\admin\frontend" && npm start"

echo [+] Starting Host Frontend (Port 3000)...
start "LupLive Host Frontend (3000)" cmd /k "cd /d "%~dp0..\host\frontend" && set BROWSER=none && npm start"

echo [+] Starting Agency Frontend (Port 5002)...
start "LupLive Agency Frontend (5002)" cmd /k "cd /d "%~dp0..\agency\frontend" && npm start"

echo [+] Starting BD Frontend (Port 5005)...
start "LupLive BD Frontend (5005)" cmd /k "cd /d "%~dp0..\bd\frontend" && npm start"

echo [+] Starting Coin Seller Frontend (Port 5006)...
start "LupLive Coin Seller Frontend (5006)" cmd /k "cd /d "%~dp0..\coinseller\frontend" && npm start"

echo [+] Starting Reseller Frontend (Port 5007)...
start "LupLive Reseller Frontend (5007)" cmd /k "cd /d "%~dp0..\reseller\frontend" && npm start"

echo.
echo ===================================================
echo [SUCCESS] All 7 services have been launched in separate windows!
echo Keep the windows open to keep the services running.
echo ===================================================
echo.
pause
