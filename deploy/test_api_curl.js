const { Client } = require('ssh2');

console.log('=== Testing API with Curl ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Test 1: Direct to Admin Backend ==="
curl -s http://127.0.0.1:5000/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a

echo ""
echo ""
echo "=== Test 2: Through Nginx (HTTP) ==="
curl -s -H "Host: agency.luplive.com" http://127.0.0.1/api/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a

echo ""
echo ""
echo "=== Test 3: Through Nginx (HTTPS) ==="
curl -s -k https://agency.luplive.com/api/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a

echo ""
echo ""
echo "=== Test 4: Check if admin backend is listening ==="
netstat -tlnp | grep 5000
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
