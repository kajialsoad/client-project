const { Client } = require('ssh2');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Nginx config for admin.luplive.com in /etc/nginx/sites-available/default ==="
grep -A 80 "server_name admin.luplive.com" /etc/nginx/sites-available/default | head -n 80

echo ""
echo "=== Test POST /admin/login via Curl ==="
curl -X POST https://admin.luplive.com/admin/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"alsadmunna12@gmail.com","password":"test"}' \\
  -v
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', (code) => {
            console.log('\n=== Done ===');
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
