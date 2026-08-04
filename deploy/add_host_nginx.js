const { Client } = require('ssh2');

console.log('=== Adding Host Nginx Configuration ===\n');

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
    ssl_certificate /etc/letsencrypt/live/luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Root directory for host frontend
    root /var/www/Lup/host/backend/public;
    index index.html;

    # Serve static files
    location / {
        try_files \\$uri \\$uri/ /index.html;
    }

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

    # Error pages
    error_page 404 /index.html;
}`;

    const commands = `
echo "=== Creating host nginx configuration ==="
cat > /etc/nginx/sites-available/host.luplive.com << 'EOF'
${nginxConfig}
EOF

echo ""
echo "=== Enabling host site ==="
ln -sf /etc/nginx/sites-available/host.luplive.com /etc/nginx/sites-enabled/

echo ""
echo "=== Testing nginx configuration ==="
nginx -t

echo ""
echo "=== Reloading nginx ==="
systemctl reload nginx

echo ""
echo "=== Checking nginx status ==="
systemctl status nginx | head -n 10

echo ""
echo "✓ Host nginx configuration added successfully!"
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
