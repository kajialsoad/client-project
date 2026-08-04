const { Client } = require('ssh2');

console.log('=== Testing Host Direct Access ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Testing localhost:5005 (host backend) ==="
curl -s http://localhost:5005/ | head -n 3

echo ""
echo "=== Testing nginx serving host files ==="
curl -s -H "Host: host.luplive.com" http://localhost/ | head -n 3

echo ""
echo "=== Checking latest nginx error log ==="
tail -n 5 /var/log/nginx/error.log | grep host

echo ""
echo "=== Checking nginx access log ==="
tail -n 5 /var/log/nginx/access.log | grep host

echo ""
echo "=== Verifying host nginx config is loaded ==="
nginx -T 2>&1 | grep -A 20 "server_name host.luplive.com" | head -n 25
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
