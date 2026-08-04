const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Pulling latest code from GitHub ==="
cd /var/www/Lup
git fetch origin lupliveas-source-only
git reset --hard origin/lupliveas-source-only

echo "=== Agency build files are already in place from git ==="
ls -la /var/www/Lup/agency/backend/public/

echo "=== Deployment Completed ==="
echo "Agency frontend updated successfully!"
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
