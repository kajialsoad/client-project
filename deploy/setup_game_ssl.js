const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Setting up SSL for Game Servers ==="

# Install Certbot if not already installed
apt-get update
apt-get install -y certbot python3-certbot-nginx

# Create Nginx config for TeenPatti
cat > /etc/nginx/sites-available/teenpatti << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name teenpatti.luplive.com;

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
    server_name teenpatti.luplive.com;

    ssl_certificate /etc/letsencrypt/live/teenpatti.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/teenpatti.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    root /var/www/Lup/teenpatti/backend/public;
    index index.html;

    location /socket.io/ {
        proxy_pass http://127.0.0.1:5003/socket.io/;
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

# Create Nginx config for Roulette
cat > /etc/nginx/sites-available/roulette << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name roulette.luplive.com;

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
    server_name roulette.luplive.com;

    ssl_certificate /etc/letsencrypt/live/roulette.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/roulette.luplive.com/privkey.pem;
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

# Create Nginx config for FerryWheel
cat > /etc/nginx/sites-available/ferrywheel << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name ferrywheel.luplive.com;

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
    server_name ferrywheel.luplive.com;

    ssl_certificate /etc/letsencrypt/live/ferrywheel.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ferrywheel.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    root /var/www/Lup/ferrywheel/backend/public;
    index index.html;

    location /socket.io/ {
        proxy_pass http://127.0.0.1:5001/socket.io/;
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

# Enable sites
ln -sf /etc/nginx/sites-available/teenpatti /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/roulette /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/ferrywheel /etc/nginx/sites-enabled/

# Test Nginx config
nginx -t

echo ""
echo "=== Nginx config created. Now obtaining SSL certificates... ==="
echo ""
echo "⚠️  IMPORTANT: Make sure DNS records are pointing to this server:"
echo "   teenpatti.luplive.com → 72.61.242.35"
echo "   roulette.luplive.com → 72.61.242.35"
echo "   ferrywheel.luplive.com → 72.61.242.35"
echo ""
echo "Run these commands manually to get SSL certificates:"
echo ""
echo "certbot --nginx -d teenpatti.luplive.com"
echo "certbot --nginx -d roulette.luplive.com"
echo "certbot --nginx -d ferrywheel.luplive.com"
echo ""
echo "Or run all at once:"
echo "certbot --nginx -d teenpatti.luplive.com -d roulette.luplive.com -d ferrywheel.luplive.com"
`;

conn.on('ready', () => {
  console.log('✅ Connected to server...\n');
  conn.exec(commands, (err, stream) => {
    if (err) {
      console.error('❌ Error:', err);
      throw err;
    }
    stream.on('close', (code, signal) => {
      console.log('\n✅ Setup completed');
      console.log('\n📝 Next Steps:');
      console.log('1. Verify DNS records are pointing to server');
      console.log('2. Run SSL certificate commands shown above');
      console.log('3. Update game URLs in database to HTTPS');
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
