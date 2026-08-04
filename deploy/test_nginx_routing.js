const { Client } = require('ssh2');

console.log('=== Testing Nginx Routing ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Testing API Call Through Nginx ==="
curl -s -H "Host: agency.luplive.com" http://127.0.0.1/api/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a | head -100

echo ""
echo ""
echo "=== Checking Nginx Error Logs ==="
tail -20 /var/log/nginx/error.log

echo ""
echo "=== Checking Nginx Access Logs for agency.luplive.com ==="
tail -20 /var/log/nginx/access.log | grep agency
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
