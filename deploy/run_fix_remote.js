const { Client } = require('ssh2');
const conn = new Client();

const commands = 'node /var/www/Lup/admin/backend/fix_agency_strings.js';

conn.on('ready', () => {
  console.log('SSH connected, running fix script...');
  conn.exec(commands, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      console.log('Done!');
      conn.end();
    })
    .on('data', (data) => { process.stdout.write(data); })
    .stderr.on('data', (data) => { process.stderr.write(data); });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#',
  readyTimeout: 60000
});
