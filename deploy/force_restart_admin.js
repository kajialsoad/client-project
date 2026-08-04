const { Client } = require('ssh2');
const conn = new Client();

const cmd = [
  // Kill anything bound to port 5000 and any admin backend node process
  'fuser -k 5000/tcp 2>/dev/null',
  'pkill -9 -f "admin/backend/index.js" 2>/dev/null',
  'sleep 2',
  'cd /var/www/Lup/admin/backend && (nohup node index.js > /tmp/admin-backend.log 2>&1 &)',
  'sleep 3',
  'echo "--- processes ---"',
  'ps aux | grep "admin/backend/index.js" | grep -v grep',
  'echo "--- log tail ---"',
  'tail -8 /tmp/admin-backend.log'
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
