const { Client } = require('ssh2');

console.log('=== Testing CORS Configuration ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Testing OPTIONS preflight request ==="
curl -X OPTIONS https://admin.luplive.com/hostSettlement/hostSettlementForHost \\
  -H "Origin: https://host.luplive.com" \\
  -H "Access-Control-Request-Method: GET" \\
  -H "Access-Control-Request-Headers: Content-Type" \\
  -v 2>&1 | grep -i "access-control\\|< HTTP"

echo ""
echo "=== Testing GET request with Origin header ==="
curl -X GET "https://admin.luplive.com/hostSettlement/hostSettlementForHost?hostId=69ce23bec66e1b4c7842fa6c&month=2026-05" \\
  -H "Origin: https://host.luplive.com" \\
  -v 2>&1 | grep -i "access-control\\|< HTTP" | head -n 10

echo ""
echo "=== Checking admin backend CORS config ==="
grep -A 10 "cors({" /var/www/Lup/admin/backend/index.js

echo ""
echo "=== Checking admin backend process ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 describe admin-backend | grep -E "status|uptime|restarts"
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
