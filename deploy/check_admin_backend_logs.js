const { Client } = require('ssh2');

console.log('=== Checking Admin Backend Logs ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Admin Backend Status ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 info admin-backend

echo ""
echo "=== Recent Admin Backend Logs (Last 30 lines) ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs admin-backend --lines 30 --nostream

echo ""
echo "=== Testing Agency API Endpoint ==="
curl -s http://127.0.0.1:5000/agency/getAgencyProfile?agencyId=69f79437934ef6d9da65f50a | head -100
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
