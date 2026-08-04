const { Client } = require('ssh2');

console.log('=== Checking Agency Frontend JS Files ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Checking main JS file for API calls ==="
cd /var/www/Lup/agency/backend/public/static/js
ls -lh main*.js

echo ""
echo "=== Searching for baseURL in JS ==="
grep -o "baseURL.*api" main*.js | head -5

echo ""
echo "=== Searching for getAgencyProfile call ==="
grep -o "getAgencyProfile[^\"]*" main*.js | head -3

echo ""
echo "=== Checking index.html ==="
cat /var/www/Lup/agency/backend/public/index.html | grep -o "main.*js"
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
