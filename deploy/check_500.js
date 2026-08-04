const { Client } = require('ssh2');
const conn = new Client();
const commands = `
export PATH=$PATH:/usr/local/bin:/usr/bin:/bin:/snap/bin:~/.npm-global/bin
source ~/.bashrc || true
source ~/.nvm/nvm.sh || true

pm2 logs admin-backend --lines 100
pm2 logs admin-backend --err --lines 50
cat /var/log/nginx/error.log | tail -n 50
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
  password: 'LupAdmin@2024#Secure#'
});