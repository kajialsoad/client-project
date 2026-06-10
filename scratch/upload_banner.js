const { Client } = require('ssh2');
const path = require('path');

const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'Munna@301Vps'
};

const LOCAL_PATH = path.resolve(__dirname, '..', 'admin', 'backend', 'storage', 'lucky_bag_banner.png');
const REMOTE_PATH = '/var/www/Lup/admin/backend/storage/lucky_bag_banner.png';

const conn = new Client();
conn.on('ready', () => {
  console.log('✅ Connected to server. Initializing SFTP...');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    console.log(`Uploading local file:\n  ${LOCAL_PATH}\nto remote:\n  ${REMOTE_PATH}...`);
    sftp.fastPut(LOCAL_PATH, REMOTE_PATH, (err) => {
      if (err) {
        console.error('❌ Upload failed:', err);
      } else {
        console.log('✅ Upload successful!');
      }
      conn.end();
    });
  });
}).on('error', (err) => {
  console.error('❌ SSH Connection Error:', err);
}).connect(SSH_CONFIG);
