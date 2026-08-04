const { Client } = require('ssh2');

console.log('=== Checking Nginx Error Logs ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Last 30 lines of nginx error log ==="
tail -30 /var/log/nginx/error.log

echo ""
echo "=== Testing agency.luplive.com directly ==="
curl -I https://agency.luplive.com/ 2>&1 | head -20

echo ""
echo "=== Testing with verbose ==="
curl -v https://agency.luplive.com/ 2>&1 | head -30
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', () => {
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
