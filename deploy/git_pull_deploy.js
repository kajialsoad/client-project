const { Client } = require('ssh2');
const conn = new Client();
const commands = `
echo "=== Pulling latest code from GitHub ==="
cd /var/www/Lup
git fetch origin lupliveas-source-only
git reset --hard origin/lupliveas-source-only

echo "=== Updating Dependencies ==="
cd admin/backend
npm install
cd ../frontend
npm install

echo "=== Building Frontend ==="
npm run build
echo "=== Copying Build Files ==="
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

echo "=== Restarting Backend ==="
cd ../backend
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin-backend
echo "=== Deployment Completed ==="
`;

conn.on('ready', () => {
  conn.exec(commands, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => { conn.end(); })
    .on('data', (data) => { process.stdout.write(data); })
    .stderr.on('data', (data) => { process.stderr.write(data); });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'Munna@301Vps'
});
