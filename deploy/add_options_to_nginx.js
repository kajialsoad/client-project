const { Client } = require('ssh2');

console.log('=== Adding OPTIONS Handling to Nginx ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Backing up nginx config ==="
cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup.options

echo ""
echo "=== Adding OPTIONS handling to Mobile App API Routes location block ==="
# Find the Mobile App API Routes location block and add OPTIONS handling
sed -i '/# Mobile App API Routes/,/proxy_set_header X-Real-IP/ {
    /proxy_set_header X-Real-IP/a\\
\\
        # Handle OPTIONS preflight requests\\
        if ($request_method = OPTIONS) {\\
            add_header Access-Control-Allow-Origin $http_origin always;\\
            add_header Access-Control-Allow-Methods "GET, POST, PUT, PATCH, DELETE, OPTIONS" always;\\
            add_header Access-Control-Allow-Headers "Authorization, Content-Type, key" always;\\
            add_header Access-Control-Allow-Credentials "true" always;\\
            return 204;\\
        }
}' /etc/nginx/sites-available/default

echo ""
echo "=== Testing nginx config ==="
nginx -t

echo ""
echo "=== Reloading nginx ==="
systemctl reload nginx

echo ""
echo "=== Testing OPTIONS request after fix ==="
curl -X OPTIONS https://admin.luplive.com/hostSettlement/hostSettlementForHost \\
  -H "Origin: https://host.luplive.com" \\
  -H "Access-Control-Request-Method: GET" \\
  -v 2>&1 | grep -i "< HTTP\\|access-control"

echo ""
echo "✓ OPTIONS handling added to nginx!"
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
