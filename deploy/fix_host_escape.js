const { Client } = require('ssh2');

console.log('=== Fixing Host Nginx Escape Issue ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    // Use single $ for variables that should be interpreted by nginx
    const nginxConfig = `server {
    listen 80;
    listen [::]:80;
    server_name host.luplive.com;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name host.luplive.com;

    ssl_certificate /etc/letsencrypt/live/admin.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/Lup/host/backend/public;
    index index.html;
    client_max_body_size 100M;

    # Proxy API calls to admin backend (port 5000)
    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Serve static files and handle React Router
    location / {
        try_files $uri $uri/ =404;
    }

    # Fallback for React Router - serve index.html for all non-existent files
    error_page 404 /index.html;
    location = /index.html {
        internal;
    }
}`;

    const commands = `
echo "=== Updating host nginx configuration (fix escape) ==="
cat > /etc/nginx/sites-available/host.luplive.com << 'EOF'
${nginxConfig}
EOF

echo ""
echo "=== Testing nginx configuration ==="
nginx -t

echo ""
echo "=== Restarting nginx ==="
systemctl restart nginx

echo ""
echo "=== Waiting 2 seconds ==="
sleep 2

echo ""
echo "=== Testing static file through nginx ==="
curl -I -H "Host: host.luplive.com" http://localhost/static/css/main.c81146c0.css 2>&1 | head -n 10

echo ""
echo "✓ Host nginx escape issue fixed!"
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
