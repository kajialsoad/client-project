const { Client } = require('ssh2');

console.log('=== Testing Agency Panel in Browser ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Testing agency page HTML ==="
curl -s -k "https://agency.luplive.com/?id=69f79437934ef6d9da65f50a" | grep -o "main\\.[a-z0-9]*\\.js" | head -1

echo ""
echo "=== Testing API endpoint directly ==="
curl -s -k "https://agency.luplive.com/api/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a"

echo ""
echo "=== Checking if static JS file exists ==="
curl -I -s -k "https://agency.luplive.com/static/js/main.30a606e5.js" | grep -E "HTTP|Content-Type|Content-Length"
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', () => {
            console.log('\n✓ Tests completed!');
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
