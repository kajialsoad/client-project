const { Client } = require('ssh2');
const conn = new Client();

conn.on('ready', () => {
  console.log('✅ Connected to server');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    const local = 'g:/Lup-main/admin/backend/socket.js';
    const remote = '/var/www/Lup/admin/backend/socket.js';
    sftp.fastPut(local, remote, (err) => {
      if (err) { console.error('Upload failed:', err.message); conn.end(); return; }
      console.log('📤 socket.js uploaded');
      // Restart admin backend
      conn.exec('pkill -f "admin/backend/index.js"; sleep 1; cd /var/www/Lup/admin/backend && nohup node index.js > /tmp/admin-backend.log 2>&1 & sleep 2; ps aux | grep "admin/backend/index.js" | grep -v grep', (err, stream) => {
        if (err) throw err;
        stream.on('close', () => conn.end())
          .on('data', d => process.stdout.write(d.toString()))
          .stderr.on('data', d => process.stderr.write(d.toString()));
      });
    });
  });
}).connect({ host: '72.61.242.35', port: 22, username: 'root', password: 'Munna@301Vps' });
