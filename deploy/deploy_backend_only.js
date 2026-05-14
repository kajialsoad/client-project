const { Client } = require('ssh2');

console.log('=== Backend Deployment Script ===\n');

const conn = new Client();

const commands = `
echo "=== Navigating to project directory ==="
cd /var/www/Lup

echo ""
echo "=== Current branch ==="
git branch

echo ""
echo "=== Fetching latest code ==="
git fetch origin

echo ""
echo "=== Resetting to remote branch ==="
git reset --hard origin/lupliveas-source-only

if [ $? -ne 0 ]; then
    echo "❌ Git pull failed"
    exit 1
fi

echo ""
echo "=== Installing dependencies (if needed) ==="
cd admin/backend
npm install --production

echo ""
echo "=== Restarting admin backend ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin-backend

echo ""
echo "=== Waiting 3 seconds for restart ==="
sleep 3

echo ""
echo "=== Checking backend status ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 list | grep admin-backend

echo ""
echo "=== Recent logs ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs admin-backend --lines 15 --nostream

echo ""
echo "✅ Backend deployed successfully!"
`;

conn.on('ready', () => {
  console.log('✅ Connected to server\n');
  
  conn.exec(commands, (err, stream) => {
    if (err) {
      console.error('❌ Error:', err);
      conn.end();
      return;
    }
    
    stream.on('close', (code) => {
      console.log('\n=== Deployment Complete ===');
      console.log('Exit code:', code);
      if (code === 0) {
        console.log('✅ Success!');
      } else {
        console.log('❌ Failed with exit code:', code);
      }
      conn.end();
    })
    .on('data', (data) => {
      process.stdout.write(data.toString());
    })
    .stderr.on('data', (data) => {
      process.stderr.write(data.toString());
    });
  });
}).on('error', (err) => {
  console.error('❌ Connection error:', err.message);
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'Munna@301Vps'
});