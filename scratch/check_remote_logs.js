const { Client } = require('ssh2');

const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'Munna@301Vps'
};

const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';

const conn = new Client();
conn.on('ready', () => {
  console.log('✅ Connected to server. Restarting admin-backend...');
  conn.exec(`${PM2_BIN} restart admin-backend && sleep 3 && ${PM2_BIN} logs admin-backend --lines 40 --nostream`, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code, signal) => {
      conn.end();
      console.log('✅ Restart and verification completed!');
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).on('error', (err) => {
  console.error('❌ SSH Connection Error:', err);
}).connect(SSH_CONFIG);
