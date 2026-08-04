const { Client } = require('ssh2');

console.log('=== Checking Agency Backend Files ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Checking public folder ==="
ls -lah /var/www/Lup/agency/backend/public/ | head -20

echo ""
echo "=== Checking if index.html exists ==="
test -f /var/www/Lup/agency/backend/public/index.html && echo "index.html EXISTS" || echo "index.html MISSING"

echo ""
echo "=== Checking index.html content ==="
head -5 /var/www/Lup/agency/backend/public/index.html

echo ""
echo "=== Checking agency backend process ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 info agency | grep -A 5 "status"

echo ""
echo "=== Testing agency backend directly ==="
curl -s http://127.0.0.1:5004/ | head -20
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
