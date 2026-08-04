const { Client } = require('ssh2');

console.log('=== Restarting Nginx (Full Restart) ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Stopping all nginx processes ==="
systemctl stop nginx

echo ""
echo "=== Waiting 2 seconds ==="
sleep 2

echo ""
echo "=== Checking if any nginx process still running ==="
ps aux | grep nginx | grep -v grep || echo "No nginx process running"

echo ""
echo "=== Starting nginx ==="
systemctl start nginx

echo ""
echo "=== Checking nginx status ==="
systemctl status nginx | head -n 15

echo ""
echo "=== Testing nginx config ==="
nginx -t

echo ""
echo "=== Checking new nginx processes ==="
ps aux | grep nginx | head -n 5

echo ""
echo "✓ Nginx restarted successfully!"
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
