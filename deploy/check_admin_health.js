const { Client } = require('ssh2');
const conn = new Client();

const cmd = [
  'echo "--- port 5000 owner ---"',
  'ss -ltnp | grep :5000',
  'echo "--- procs ---"',
  'pgrep -af admin/backend/index.js',
  'echo "--- log tail ---"',
  'tail -10 /tmp/admin-backend.log'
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
