const { Client } = require('ssh2');
const conn = new Client();

const nginxConfig = `
server {
    listen 80;
    listen [::]:80;
    server_name agency.luplive.com;
    
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    return 301 https://agency.luplive.com$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name agency.luplive.com;

    ssl_certificate /etc/letsencrypt/live/admin.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/Lup/agency/backend/public;
    index index.html;
    client_max_body_size 100M;

    # API calls go to admin backend (port 5000) - same as admin panel
    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Mobile App API Routes - same as admin panel
    location ~ ^/(user|badge|tag|liveUser|history|currency|dashboard|chatTopic|chat|post|video|favorite|comment|svga|gift|setting|getStreamingSummary|banner|reaction|coinPlan|vipPlan|giftCategory|fakeComment|location|host|level|complain|commissionRate|coinSeller|coinSellerHistory|block|advertisement|agency|agencyRedeem|agencySettlementHistory|hostRequest|hostSettlementHistory|liveStreamingHistory|notification|paymentMethod|pkGiftHistory|purchase|redeem|report|song|staff|sticker|suggestedMessage|theme|wallet|avatarFrame|fansRanking|accessRole|auditHistory|validateLogin|checkUserLiveOrNot|getFakeLiveList)(/|$) {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /storage/ {
        alias /var/www/Lup/admin/backend/storage/;
    }

    location / {
        try_files $uri /index.html;
    }
}
`;

const commands = `
echo "=== Updating Agency Nginx Config ==="
cat > /etc/nginx/sites-available/agency << 'EOF'
${nginxConfig}
EOF

echo "=== Testing Nginx Config ==="
nginx -t

echo "=== Reloading Nginx ==="
systemctl reload nginx

echo "=== Done ==="
`;

conn.on('ready', () => {
  conn.exec(commands, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => { conn.end(); })
    .on('data', (data) => { process.stdout.write(data); })
    .stderr.on('data', (data) => { process.stderr.write(data); });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});
