const { Client } = require('ssh2');
const conn = new Client();
const commands = `
cd /var/www/Lup/admin/backend
grep -n -A 10 -B 10 assignTag server/user/user.controller.js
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
  password: 'Munna@301Vps'
});