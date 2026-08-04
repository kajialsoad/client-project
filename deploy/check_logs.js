const { Client } = require('ssh2');
const conn = new Client();
const commands = `
echo "=== PM2 Admin Backend Logs ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs admin-backend --lines 50 --nostream
echo ""
echo "=== Nginx Error Logs ==="
tail -n 50 /var/log/nginx/error.log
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
