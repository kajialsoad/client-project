const { Client } = require('ssh2');

console.log('=== Checking Host Error (Live) ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Latest Nginx Error Log (last 20 lines) ==="
tail -n 20 /var/log/nginx/error.log

echo ""
echo "=== Current Host Nginx Config ==="
cat /etc/nginx/sites-available/host.luplive.com

echo ""
echo "=== Testing if index.html exists ==="
ls -la /var/www/Lup/host/backend/public/index.html

echo ""
echo "=== Testing direct file access ==="
cat /var/www/Lup/host/backend/public/index.html | head -n 5

echo ""
echo "=== Checking nginx process ==="
ps aux | grep nginx | head -n 5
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
