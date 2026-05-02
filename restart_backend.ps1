# Restart Backend Script (PowerShell)
# This script will connect to VPS and restart the backend

Write-Host "================================" -ForegroundColor Green
Write-Host "🔄 Restarting Backend Server..." -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""

$server = "root@72.61.242.35"

Write-Host "Connecting to VPS server..." -ForegroundColor Yellow
Write-Host ""

# Commands to run on server
$commands = @"
echo '1. Checking current backend status...'
pm2 list | grep admin-backend

echo ''
echo '2. Restarting admin backend...'
cd /var/www/Lup/admin/backend
pm2 restart admin-backend

echo ''
echo '3. Waiting for restart...'
sleep 3

echo ''
echo '4. Checking new status...'
pm2 list | grep admin-backend

echo ''
echo '5. Recent logs...'
pm2 logs admin-backend --lines 20 --nostream

echo ''
echo '✅ Backend restarted successfully!'
echo '🌐 Admin Panel: https://admin.luplive.com'
"@

# Execute commands on server
Write-Host "Executing commands on server..." -ForegroundColor Yellow
Write-Host ""

# Using ssh command
ssh $server $commands

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "✅ Done!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
