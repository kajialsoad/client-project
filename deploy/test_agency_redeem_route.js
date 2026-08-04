const { Client } = require('ssh2');

console.log('=== Testing Agency Redeem Route ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Testing redeem page ==="
curl -s -k "https://agency.luplive.com/agencypanel/agencyredeem" | head -10

echo ""
echo "=== Testing redeem API ==="
curl -s -k "https://agency.luplive.com/api/agencyRedeem/getAgencyWise?agencyId=69f79437934ef6d9da65f50a" | jq -r '.status, .message'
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
