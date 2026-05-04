# Monitor agency center logs in real-time
Write-Host "=== Monitoring Agency Center Logs ===" -ForegroundColor Green
Write-Host "Please open Agency Center in the mobile app now..." -ForegroundColor Yellow
Write-Host ""

# Monitor logcat for agency-related logs
adb -s R58NC53EG5M logcat | Select-String -Pattern "chromium.*CONSOLE|agency|getAgencyProfile|error|500|WebActivity.*Page"