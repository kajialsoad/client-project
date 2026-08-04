const { Client } = require('ssh2');

console.log('=== Checking Host Nginx Error ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Nginx Error Log (last 50 lines) ==="
tail -n 50 /var/log/nginx/error.log

echo ""
echo "=== Current Host Nginx Configuration ==="
cat /etc/nginx/sites-available/host.luplive.com

echo ""
echo "=== Testing nginx config ==="
nginx -t

echo ""
echo "=== Checking if symlink exists ==="
ls -la /etc/nginx/sites-enabled/ | grep host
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
