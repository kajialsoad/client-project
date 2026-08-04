const { Client } = require('ssh2');

console.log('=== Fixing Host Nginx Static File Serving ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const nginxConfig = `server {
    listen 80;
    server_name host.luplive.com;

    # Root directory for static files
    root /var/www/Lup/host/backend/public;
    index index.html;

    # Logging
    access_log /var/log/nginx/host.luplive.com.access.log;
    error_log /var/log/nginx/host.luplive.com.error.log;

    # Serve static files directly
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Mobile App API Routes - proxy to admin backend
    location ~ ^/(hostProfile|hostSettlement|hostWithdraw|hostRedeemRequest|hostRedeemHistory|hostRedeemDetails|hostRequestHistory|hostRequestDetails|hostDashboard) {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # CORS headers
        add_header 'Access-Control-Allow-Origin' 'https://host.luplive.com' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
        
        # Handle OPTIONS preflight
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' 'https://host.luplive.com' always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Content-Length' 0;
            add_header 'Content-Type' 'text/plain';
            return 204;
        }
    }

    # Handle 404 errors by serving index.html (for HashRouter)
    error_page 404 /index.html;
    location = /index.html {
        internal;
    }
}`;

    const commands = `
echo "=== Backing up current nginx config ==="
cp /etc/nginx/sites-available/host.luplive.com /etc/nginx/sites-available/host.luplive.com.backup.$(date +%Y%m%d_%H%M%S)

echo ""
echo "=== Writing new nginx config ==="
cat > /etc/nginx/sites-available/host.luplive.com << 'NGINX_EOF'
${nginxConfig}
NGINX_EOF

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
echo "=== Verifying static files exist ==="
ls -lah /var/www/Lup/host/backend/public/ | head -n 20

echo ""
echo "✓ Nginx configuration updated!"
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
