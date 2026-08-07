const { Client } = require('ssh2');

const conn = new Client();

const commands = `
echo "=== Listing files in /etc/nginx/sites-enabled/ ==="
ls -la /etc/nginx/sites-enabled/

echo ""
echo "=== Searching for admin.luplive.com in /etc/nginx/sites-enabled/ ==="
grep -rn "admin.luplive.com" /etc/nginx/sites-enabled/

echo ""
echo "=== Checking file default in sites-enabled ==="
grep -n "location" /etc/nginx/sites-enabled/default | head -n 30
`;

conn.on('ready', () => {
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
