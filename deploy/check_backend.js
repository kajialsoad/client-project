const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Checking Agency Backend Public Folder ==="
cd /var/www/Lup/agency/backend/public
echo "--- index.html title ---"
grep -o '<title>.*</title>' index.html
echo ""
echo "--- File list ---"
ls -la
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
