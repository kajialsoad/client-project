const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Checking Nginx Configuration ==="
echo "--- Agency domain config ---"
grep -r "agency.luplive.com" /etc/nginx/sites-enabled/ -A 10
echo ""
echo "--- Admin domain config ---"
grep -r "admin.luplive.com" /etc/nginx/sites-enabled/ -A 10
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
