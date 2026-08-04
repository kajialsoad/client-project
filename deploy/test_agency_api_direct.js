const { Client } = require('ssh2');

console.log('=== Testing Agency API Directly ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Testing from localhost (should work) ==="
curl -s "http://127.0.0.1:5000/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a"

echo ""
echo ""
echo "=== Testing through nginx (currently failing) ==="
curl -s -k "https://agency.luplive.com/api/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a" | head -20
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
