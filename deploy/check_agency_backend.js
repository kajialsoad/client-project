const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Checking PM2 Processes ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 list

echo ""
echo "=== Checking if Agency Backend is Running ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 describe agency

echo ""
echo "=== Checking Port 5004 ==="
netstat -tulpn | grep 5004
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
