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

echo "=== Building Admin Frontend ==="
# Already in admin/frontend from previous step
npm run build
echo "=== Copying Admin Build Files ==="
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

echo "=== Building Agency Frontend ==="
cd ../../agency/frontend
npm install
npm run build
echo "=== Copying Agency Build Files ==="
rm -rf ../backend/public/*
cp -r build/* ../backend/public/

echo "=== Restarting Backend ==="
cd ../../admin/backend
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
  password: 'LupAdmin@2024#Secure#'
});
