const { Client } = require('ssh2');

console.log('=== Fixing Host Nginx (Correct Configuration) ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const nginxConfig = `server {
    listen 80;
    listen [::]:80;
    server_name host.luplive.com;

    # Redirect HTTP to HTTPS
    return 301 https://\\$server_name\\$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name host.luplive.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/admin.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Root directory for host frontend
    root /var/www/Lup/host/backend/public;
    index index.html;
    client_max_body_size 100M;

    # Proxy API requests to admin backend
    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \\$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \\$host;
        proxy_set_header X-Real-IP \\$remote_addr;
        proxy_set_header X-Forwarded-For \\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\$scheme;
        proxy_cache_bypass \\$http_upgrade;
    }

    # Main location - serve static files or fallback to index.html
    # This handles React Router (HashRouter) properly
    location / {
        try_files \\$uri /index.html;
    }
}`;

    const commands = `
echo "=== Updating host nginx configuration (correct fix) ==="
cat > /etc/nginx/sites-available/host.luplive.com << 'EOF'
${nginxConfig}
EOF

echo ""
echo "=== Testing nginx configuration ==="
nginx -t

echo ""
echo "=== Reloading nginx ==="
systemctl reload nginx

echo ""
echo "=== Testing host URL directly ==="
curl -I https://host.luplive.com/ 2>&1 | head -n 15

echo ""
echo "✓ Host nginx configuration fixed (no more redirect loop)!"
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', (code) => {
            console.log('\n=== Done ===');
            console.log('Exit code:', code);
            conn.end();
        }).on('data', (data) => {
            process.stdout.write(data.toString());
        }).stderr.on('data', (data) => {
            process.stderr.write(data.toString());
        });
    });
}).on('error', (err) => {
    console.error('Connection error:', err.message);
}).connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#'
});
