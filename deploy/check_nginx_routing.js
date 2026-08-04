const { Client } = require('ssh2');
const conn = new Client();

const cmd = [
  'echo "=== nginx config test ==="',
  'nginx -t 2>&1',
  'echo "=== enabled sites ==="',
  'ls -1 /etc/nginx/sites-enabled/',
  'echo "=== default site server_names + roots ==="',
  'grep -nE "server_name|root|proxy_pass|location /api" /etc/nginx/sites-available/default | head -40',
  'echo "=== /api/ proxy routes (localhost) ==="',
  'for p in salaryProgress/rules?roomType=live coinRequest kyc salary/myProgress; do code=$(curl -s -o /dev/null -w "%{http_code}" -H "Host: admin.luplive.com" http://127.0.0.1:5000/$p); echo "backend /$p => $code"; done',
  'echo "=== through nginx https (/api/) ==="',
  'for p in salaryProgress/rules?roomType=live coinRequest kyc; do code=$(curl -sk -o /dev/null -w "%{http_code}" https://admin.luplive.com/api/$p); echo "nginx /api/$p => $code"; done',
  'echo "=== phone portals ==="',
  'for d in bd reseller coinseller; do code=$(curl -sk -o /dev/null -w "%{http_code}" https://$d.luplive.com/); echo "$d.luplive.com => $code"; done'
].join('\n');

conn.on('ready', () => {
  console.log('Connected');
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
      .on('data', d => process.stdout.write(d.toString()))
      .stderr.on('data', d => process.stderr.write(d.toString()));
  });
}).connect({ host: '72.61.242.35', port: 22, username: 'root', password: 'LupAdmin@2024#Secure#' });
