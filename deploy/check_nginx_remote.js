const { Client } = require('ssh2');
const conn = new Client();

const cmds = 'ls /etc/nginx/sites-enabled && cat /etc/nginx/sites-enabled/*';

conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end()).on('data', d => console.log(d.toString())).stderr.on('data', d => console.error(d.toString()));
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});
