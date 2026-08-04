const { Client } = require('ssh2');
const conn = new Client();

const cmd = [
  'echo "--- systemd services with Lup/admin ---"',
  'systemctl list-units --type=service --all 2>/dev/null | grep -iE "lup|admin|node" || echo none',
  'echo "--- pm2? ---"',
  'which pm2 || echo "no pm2"',
  'echo "--- forever/nodemon? ---"',
  'pgrep -af "forever\\|nodemon\\|pm2" || echo none',
  'echo "--- new code check (resolveRoomFrame effectiveLevel) ---"',
  'grep -n "effectiveLevel" /var/www/Lup/admin/backend/server/liveUser/liveUser.controller.js',
  'echo "--- new code check (currentLevelFloorCoins) ---"',
  'grep -n "currentLevelFloorCoins" /var/www/Lup/admin/backend/socket.js',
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
