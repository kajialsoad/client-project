const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
  const cmd = `echo "=== sites-enabled ==="; ls -l /etc/nginx/sites-enabled/; echo "\n=== default ==="; cat /etc/nginx/sites-available/default; echo "\n=== nginx -T admin.luplive.com ==="; nginx -T 2>&1 | grep -A 80 -B 5 "server_name admin.luplive.com"`;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end()).on('data', d => process.stdout.write(d.toString())).stderr.on('data', d => process.stderr.write(d.toString()));
  });
}).connect({ host:'72.61.242.35', port:22, username:'root', password:'LupAdmin@2024#Secure#' });
