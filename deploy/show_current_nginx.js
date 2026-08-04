const { Client } = require('ssh2');

console.log('=== Showing Current Nginx Configuration ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Agency Nginx Config ==="
cat /etc/nginx/sites-available/agency

echo ""
echo ""
echo "=== Testing Direct API Call ==="
curl -s https://agency.luplive.com/api/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a | jq .

echo ""
echo "=== Recent Nginx Access Log ==="
tail -5 /var/log/nginx/access.log | grep agency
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
