const { Client } = require('ssh2');
const conn = new Client();
const commands = `
echo "=== Checking /home/code/admin/backend/storage ==="
ls -la /home/code/admin/backend/storage | wc -l
ls -la /home/code/admin/backend/storage | head -n 10

echo "\\n=== Checking /home/code/admin/backend/svga ==="
ls -la /home/code/admin/backend/svga | wc -l
ls -la /home/code/admin/backend/svga | head -n 10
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