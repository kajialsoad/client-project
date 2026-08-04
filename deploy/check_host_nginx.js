const { Client } = require('ssh2');

console.log('=== Checking Host Nginx Configuration ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Checking if host.luplive.com nginx config exists ==="
ls -la /etc/nginx/sites-available/ | grep host

echo ""
echo "=== Checking nginx sites-enabled ==="
ls -la /etc/nginx/sites-enabled/ | grep host

echo ""
echo "=== Showing host nginx config (if exists) ==="
cat /etc/nginx/sites-available/host.luplive.com 2>/dev/null || echo "Host config not found"

echo ""
echo "=== Checking what's listening on port 5005 ==="
netstat -tulpn | grep 5005 || ss -tulpn | grep 5005

echo ""
echo "=== Testing host backend directly ==="
curl -I http://localhost:5005/

echo ""
echo "=== Checking PM2 host process ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 info host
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
