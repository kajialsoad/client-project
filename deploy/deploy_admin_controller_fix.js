const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

const localFilePath = path.join(__dirname, '../admin/backend/server/admin/admin.controller.js');
const fileContent = fs.readFileSync(localFilePath, 'utf8');

const conn = new Client();

conn.on('ready', () => {
  console.log('Connected to server via SSH...');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    const remotePath = '/var/www/Lup/admin/backend/server/admin/admin.controller.js';
    
    sftp.writeFile(remotePath, fileContent, (err) => {
      if (err) throw err;
      console.log('Uploaded admin.controller.js successfully!');

      conn.exec('/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin', (err, stream) => {
        if (err) throw err;
        stream.on('close', () => {
          console.log('PM2 restarted successfully!');
          conn.end();
        }).on('data', d => console.log(d.toString())).stderr.on('data', d => console.error(d.toString()));
      });
    });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});
