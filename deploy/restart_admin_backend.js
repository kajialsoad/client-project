const { Client } = require('ssh2');

console.log('=== Restarting Admin Backend ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Checking current admin backend status ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 list | grep admin

echo ""
echo "=== Restarting admin backend ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin

echo ""
echo "=== Waiting 3 seconds ==="
sleep 3

echo ""
echo "=== Checking admin backend status after restart ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 list | grep admin

echo ""
echo "=== Checking admin backend logs ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs admin --lines 20 --nostream

echo ""
echo "✓ Admin backend restarted!"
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
