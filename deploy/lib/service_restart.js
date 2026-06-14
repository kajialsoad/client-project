const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';

function buildRestartServicesCommand() {
  return [
    'cp /var/www/Lup/nginx-config.conf /etc/nginx/sites-available/default',
    'nginx -t && systemctl reload nginx',
    `${PM2_BIN} restart admin-backend --update-env`,
    `${PM2_BIN} restart agency --update-env`,
    `${PM2_BIN} restart host --update-env`,
    'sleep 5',
    `${PM2_BIN} list | grep -E "admin-backend|agency|host"`,
  ].join(' ; ');
}

function buildVerifyDeploymentCommand() {
  return [
    'echo "=== Deployed frontend bundles ==="',
    'echo -n "Admin:  " && grep -o "main\\.[^\\"]*\\.js" /var/www/Lup/admin/backend/public/index.html | head -1 || echo "missing index.html"',
    'echo -n "Agency: " && grep -o "main\\.[^\\"]*\\.js" /var/www/Lup/agency/backend/public/index.html | head -1 || echo "missing index.html"',
    'echo -n "Host:   " && grep -o "main\\.[^\\"]*\\.js" /var/www/Lup/host/backend/public/index.html | head -1 || echo "missing index.html"',
    'echo "=== HTTP checks ==="',
    'curl -s -o /dev/null -w "admin:%{http_code} " https://admin.luplive.com/',
    'curl -s -o /dev/null -w "agency:%{http_code} " https://agency.luplive.com/',
    'curl -s -o /dev/null -w "host:%{http_code}\\n" https://host.luplive.com/',
  ].join(' ; ');
}

module.exports = {
  PM2_BIN,
  buildRestartServicesCommand,
  buildVerifyDeploymentCommand,
};
