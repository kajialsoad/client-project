const { Client } = require('ssh2');

console.log('=== Checking Real-time Nginx and Backend Logs ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    console.log('Please refresh the browser now and check the logs below:\n');
    console.log('='.repeat(60));
    
    const commands = `
echo "=== Watching Nginx Error Log ==="
timeout 10 tail -f /var/log/nginx/error.log &

echo ""
echo "=== Watching Admin Backend Log ==="
timeout 10 /root/.nvm/versions/node/v18.20.2/bin/pm2 logs admin-backend --lines 0 --raw &

wait
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', () => {
            console.log('\n' + '='.repeat(60));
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
