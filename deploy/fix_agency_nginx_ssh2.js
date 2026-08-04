const { Client } = require('ssh2');

console.log('=== Fixing Agency Nginx Proxy Configuration ===\n');

const nginxConfig = `server {
    listen 80;
    listen [::]:80;
    server_name agency.luplive.com;
    
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    return 301 https://agency.luplive.com\\$request_uri;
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
        proxy_set_header Host \\$host;
        proxy_set_header X-Forwarded-Proto \\$scheme;
        proxy_set_header X-Forwarded-For \\$proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP \\$remote_addr;
    }

    # Serve static files
    location / {
        try_files \\$uri /index.html;
    }
}`;

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Updating Agency Nginx Config ==="
cat > /etc/nginx/sites-available/agency << 'EOFCONFIG'
${nginxConfig}
EOFCONFIG

echo ""
echo "=== Testing Nginx Config ==="
nginx -t

echo ""
echo "=== Reloading Nginx ==="
systemctl reload nginx

echo ""
echo "=== Verifying Config ==="
cat /etc/nginx/sites-available/agency | grep -A 3 "location /api/"

echo ""
echo "=== Done ==="
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error executing commands:', err);
            conn.end();
            return;
        }
        
        stream.on('close', (code, signal) => {
            console.log('\n✅ Nginx configuration updated successfully!');
            console.log('API calls from agency.luplive.com/api/ now proxy to admin backend (port 5000)');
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
