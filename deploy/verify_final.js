const { Client } = require('ssh2');
const conn = new Client();

const cmd = [
  'echo "--- recalc-on-read code ---"',
  'grep -n "getRoomInfo level resync" /var/www/Lup/admin/backend/socket.js',
  'echo "--- port owner ---"',
  'ss -ltnp | grep :5000',
  'echo "--- http health ---"',
  'curl -s -o /dev/null -w "HTTP_CODE=%{http_code}" http://127.0.0.1:5000/ || echo curlfail'
].join('\n');

conn.on('ready', () => {
  console.log('✅ Connected');
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
      .on('data', d => process.stdout.write(d.toString()))
      .stderr.on('data', d => process.stderr.write(d.toString()));
  });
}).connect({ host: '72.61.242.35', port: 22, username: 'root', password: 'LupAdmin@2024#Secure#' });
