const { Client } = require('ssh2');

console.log('=== Debugging Host Static Files ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Checking host public directory ==="
ls -la /var/www/Lup/host/backend/public/

echo ""
echo "=== Checking static directory ==="
ls -la /var/www/Lup/host/backend/public/static/

echo ""
echo "=== Checking CSS files ==="
ls -la /var/www/Lup/host/backend/public/static/css/

echo ""
echo "=== Checking JS files ==="
ls -la /var/www/Lup/host/backend/public/static/js/

echo ""
echo "=== Testing direct file access ==="
curl -I http://localhost:5005/static/css/main.c81146c0.css 2>&1 | head -n 10

echo ""
echo "=== Testing through nginx ==="
curl -I -H "Host: host.luplive.com" http://localhost/static/css/main.c81146c0.css 2>&1 | head -n 10

echo ""
echo "=== Checking nginx error log ==="
tail -n 10 /var/log/nginx/error.log | grep host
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
