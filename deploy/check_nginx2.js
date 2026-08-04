const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Listing Nginx Config Files ==="
ls -la /etc/nginx/sites-enabled/
echo ""
echo "=== Checking default config ==="
cat /etc/nginx/sites-enabled/default | head -100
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
