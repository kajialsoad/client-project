const { Client } = require('ssh2');

console.log('=== Checking Admin Nginx Config ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Finding admin nginx config ==="
ls /etc/nginx/sites-available/ | grep -i admin || echo "No admin config found"

echo ""
echo "=== Checking all nginx configs for admin.luplive.com ==="
grep -r "admin.luplive.com" /etc/nginx/sites-available/ | head -n 5

echo ""
echo "=== Testing direct backend OPTIONS ==="
curl -X OPTIONS http://localhost:5000/hostSettlement/hostSettlementForHost \\
  -H "Origin: https://host.luplive.com" \\
  -H "Access-Control-Request-Method: GET" \\
  -v 2>&1 | grep -i "< HTTP\\|access-control"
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
