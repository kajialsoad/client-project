const { Client } = require('ssh2');

console.log('=== Testing Agency Panel ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Testing main page ==="
curl -s -k https://agency.luplive.com/ | head -5

echo ""
echo "=== Testing with agency ID ==="
curl -s -k "https://agency.luplive.com/?id=69f79437934ef6d9da65f50a" | head -5

echo ""
echo "=== Testing API call ==="
curl -s -k "https://agency.luplive.com/api/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a" | jq -r '.status, .message'

echo ""
echo "=== Testing static files ==="
curl -I -s -k https://agency.luplive.com/static/js/main.30a606e5.js | grep -E "HTTP|Content-Type"

echo ""
echo "=== Checking nginx error log (should be empty now) ==="
tail -5 /var/log/nginx/error.log | grep agency || echo "No errors found!"
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', () => {
            console.log('\n✓ All tests completed!');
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
