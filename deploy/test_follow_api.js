const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Testing Follow API ==="
echo ""
echo "1. Checking admin backend process:"
/root/.nvm/versions/node/v18.20.2/bin/pm2 list | grep admin-backend
echo ""
echo "2. Checking .env SECRET_KEY:"
grep SECRET_KEY /var/www/Lup/admin/backend/.env
echo ""
echo "3. Testing follow API with curl:"
curl -X POST https://admin.luplive.com/api/follower/followUnfollow \\
  -H "Content-Type: application/json" \\
  -H "key: BS67Rfb0Tf" \\
  -d '{"fromUserId":"invalid","toUserId":"invalid"}' \\
  -w "\\nHTTP Status: %{http_code}\\n"
echo ""
echo "4. Checking recent backend logs:"
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs admin-backend --lines 50 --nostream | tail -30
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
