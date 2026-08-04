const { Client } = require('ssh2');
const conn = new Client();
const commands = `
echo "=== Searching for storage folder in root / ==="
find / -name "storage" -type d 2>/dev/null | grep -i "luplive\|lup"

echo "\\n=== Searching for male.png or female.png in /var/www/ ==="
find /var/www/ -name "male.png" -o -name "female.png" 2>/dev/null

echo "\\n=== Checking older backups in /root or /home ==="
find /root /home -name "storage" -type d 2>/dev/null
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