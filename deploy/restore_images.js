const { Client } = require('ssh2');
const conn = new Client();
const commands = `
echo "=== Restoring old storage and svga folders ==="
cp -rn /home/code/admin/backend/storage/* /var/www/Lup/admin/backend/storage/ 2>/dev/null || true
cp -rn /home/code/admin/backend/svga /var/www/Lup/admin/backend/ 2>/dev/null || true

echo "\\n=== Verifying restoration ==="
ls -la /var/www/Lup/admin/backend/storage | wc -l
ls -la /var/www/Lup/admin/backend/svga | wc -l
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