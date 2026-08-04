const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Fixing Roulette Nginx Config ==="

# Update roulette config to use correct domain
cat > /etc/nginx/sites-available/roulette << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name roulettecasino.luplive.com roulette.luplive.com;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        return 301 https://\$host\$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name roulettecasino.luplive.com roulette.luplive.com;

    ssl_certificate /etc/letsencrypt/live/roulettecasino.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/roulettecasino.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    root /var/www/Lup/roulettecasino/backend/public;
    index index.html;

    location /socket.io/ {
        proxy_pass http://127.0.0.1:5002/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
EOF

echo ""
echo "=== Testing Nginx Configuration ==="
nginx -t

echo ""
echo "=== Reloading Nginx ==="
systemctl reload nginx

echo ""
echo "✅ Roulette config fixed!"
echo ""
echo "Game URLs:"
echo "- https://teenpatti.luplive.com"
echo "- https://roulettecasino.luplive.com"
echo "- https://ferrywheel.luplive.com"
`;

conn.on('ready', () => {
  console.log('✅ Connected to server...\n');
  conn.exec(commands, (err, stream) => {
    if (err) {
      console.error('❌ Error:', err);
      throw err;
    }
    stream.on('close', (code, signal) => {
      console.log('\n✅ Roulette config fixed and nginx reloaded');
      conn.end();
    })
    .on('data', (data) => {
      process.stdout.write(data.toString());
    })
    .stderr.on('data', (data) => {
      process.stderr.write(data.toString());
    });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});

conn.on('error', (err) => {
  console.error('❌ Connection Error:', err.message);
});
