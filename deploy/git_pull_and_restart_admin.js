const { Client } = require('ssh2');

console.log('=== Git Pull and Restart Admin Backend ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Navigating to project directory ==="
cd /var/www/Lup

echo ""
echo "=== Git pull ==="
git pull

echo ""
echo "=== Restarting admin backend ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin-backend

echo ""
echo "=== Waiting 3 seconds ==="
sleep 3

echo ""
echo "=== Checking admin backend status ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 list | grep admin-backend

echo ""
echo "=== Testing OPTIONS request ==="
curl -X OPTIONS https://admin.luplive.com/hostSettlement/hostSettlementForHost \\
  -H "Origin: https://host.luplive.com" \\
  -H "Access-Control-Request-Method: GET" \\
  -H "Access-Control-Request-Headers: Content-Type" \\
  -v 2>&1 | grep -i "access-control\\|< HTTP"

echo ""
echo "✓ Admin backend deployed and restarted!"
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
