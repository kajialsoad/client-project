const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Finding Nginx Configuration ==="
echo ""
echo "1. List all nginx site configs:"
ls -la /etc/nginx/sites-enabled/
echo ""
echo "2. Check admin backend nginx config:"
cat /etc/nginx/sites-enabled/default | grep -A 30 "admin.luplive.com"
echo ""
echo "3. Check if there's a separate config file:"
find /etc/nginx -name "*admin*" -o -name "*luplive*"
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
