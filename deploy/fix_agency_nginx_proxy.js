const { execSync } = require('child_process');

console.log('=== Fixing Agency Nginx Proxy Configuration ===\n');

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

    # Proxy API calls to admin backend (port 5000)
    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Serve static files
    location / {
        try_files $uri /index.html;
    }
}
`;

const commands = [
    'echo "=== Updating Agency Nginx Config ==="',
    `cat > /etc/nginx/sites-available/agency << 'EOF'\n${nginxConfig}\nEOF`,
    'echo "=== Testing Nginx Config ==="',
    'nginx -t',
    'echo "=== Reloading Nginx ==="',
    'systemctl reload nginx',
    'echo "=== Done ==="'
];

const sshCommand = `ssh root@admin.luplive.com "${commands.join(' && ')}"`;

try {
    console.log('Updating nginx configuration...\n');
    execSync(sshCommand, { stdio: 'inherit' });
    console.log('\n✅ Nginx configuration updated successfully!');
    console.log('API calls from agency.luplive.com/api/ now proxy to admin backend (port 5000)');
} catch (error) {
    console.error('\n❌ Error:', error.message);
}