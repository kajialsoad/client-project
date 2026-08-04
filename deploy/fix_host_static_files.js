const { Client } = require('ssh2');

console.log('=== Fixing Host Static Files ===\n');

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

    # Serve static files (CSS, JS, images)
    location /static/ {
        try_files \\$uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Serve other static assets
    location ~* \\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)\\$ {
        try_files \\$uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Serve manifest and other root files
    location ~* \\.(json|txt|xml)\\$ {
        try_files \\$uri =404;
    }

    # Main location - serve index.html for all routes (React Router)
    location / {
        try_files \\$uri /index.html;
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
}`;

    const commands = `
echo "=== Updating host nginx configuration for static files ==="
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
echo "=== Verifying static files exist ==="
ls -la /var/www/Lup/host/backend/public/static/

echo ""
echo "✓ Host static files configuration fixed!"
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
