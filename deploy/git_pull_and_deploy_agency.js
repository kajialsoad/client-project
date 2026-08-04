const { Client } = require('ssh2');

console.log('=== Git Pull and Deploy Agency ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Navigating to project directory ==="
cd /var/www/Lup

echo ""
echo "=== Git pull latest changes ==="
git pull origin lupliveas-source-only

echo ""
echo "=== Installing agency frontend dependencies ==="
cd agency/frontend
npm install

echo ""
echo "=== Building agency frontend ==="
npm run build

echo ""
echo "=== Stopping agency backend ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 stop agency

echo ""
echo "=== Removing old public files ==="
rm -rf ../backend/public/*

echo ""
echo "=== Copying new build files ==="
cp -r build/* ../backend/public/

echo ""
echo "=== Starting agency backend ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 start agency

echo ""
echo "=== Checking agency backend status ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 info agency | grep -A 3 "status"

echo ""
echo "✓ Deployment complete!"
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
