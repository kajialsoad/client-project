const { Client } = require('ssh2');

console.log('=== Fixing Agency Nginx Redirect Loop ===\n');

const nginxConfig = `server {
    listen 80;
    listen [::]:80;
    server_name agency.luplive.com;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    return 301 https://$host$request_uri;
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

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    // Create temp file with config
    const tempConfig = nginxConfig.replace(/\$/g, '\\$');
    
    const commands = `
echo "=== Creating new nginx config ==="
cat > /tmp/agency_nginx_config << 'EOFCONFIG'
${nginxConfig}
EOFCONFIG

echo "=== Backing up old config ==="
cp /etc/nginx/sites-available/agency /etc/nginx/sites-available/agency.backup.$(date +%s)

echo "=== Installing new config ==="
mv /tmp/agency_nginx_config /etc/nginx/sites-available/agency

echo "=== Testing nginx config ==="
nginx -t

if [ $? -eq 0 ]; then
    echo ""
    echo "=== Reloading nginx ==="
    systemctl reload nginx
    echo "✓ Nginx reloaded successfully"
    
    echo ""
    echo "=== Testing agency.luplive.com ==="
    sleep 2
    curl -I -k https://agency.luplive.com/ 2>&1 | head -10
else
    echo "✗ Nginx config test failed, restoring backup"
    cp /etc/nginx/sites-available/agency.backup.* /etc/nginx/sites-available/agency
fi
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', () => {
            console.log('\n=== Done ===');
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
