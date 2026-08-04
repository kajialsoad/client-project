const { Client } = require('ssh2');

console.log('=== Comparing Agency vs Host Configs ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Agency Nginx Config ==="
cat /etc/nginx/sites-available/agency

echo ""
echo "=== Host Nginx Config ==="
cat /etc/nginx/sites-available/host.luplive.com

echo ""
echo "=== Testing agency URL ==="
curl -I https://agency.luplive.com/ 2>&1 | head -n 10

echo ""
echo "=== Testing host URL ==="
curl -I https://host.luplive.com/ 2>&1 | head -n 10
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
