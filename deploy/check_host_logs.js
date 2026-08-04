const { Client } = require('ssh2');

console.log('=== Checking Host Backend Logs ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== PM2 Host Status ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 list | grep host

echo ""
echo "=== Host Error Logs (last 50 lines) ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs host --lines 50 --nostream --err

echo ""
echo "=== Host Output Logs (last 50 lines) ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs host --lines 50 --nostream --out

echo ""
echo "=== Nginx Error Logs for host.luplive.com ==="
tail -n 30 /var/log/nginx/error.log | grep -i host || echo "No host-related errors"

echo ""
echo "=== Testing host backend directly ==="
curl -v http://localhost:5005/ 2>&1 | head -n 30

echo ""
echo "=== Checking host backend public directory ==="
ls -la /var/www/Lup/host/backend/public/ | head -n 20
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
