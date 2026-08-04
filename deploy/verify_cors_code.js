const { Client } = require('ssh2');

console.log('=== Verifying CORS Code on Server ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Checking CORS configuration in deployed code ==="
grep -A 15 "CORS" /var/www/Lup/admin/backend/index.js | head -n 20

echo ""
echo "=== Checking if OPTIONS handler exists ==="
grep -n "app.options" /var/www/Lup/admin/backend/index.js

echo ""
echo "=== Checking admin backend logs for errors ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs admin-backend --lines 30 --nostream
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', (code) => {
            console.log('\n=== Done ===');
            console.log('Exit code:', code);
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
