const { Client } = require('ssh2');
const conn = new Client();

const cmds = `
echo "=== Testing lowercase email rkrazondia@gmail.com ==="
curl -X POST https://admin.luplive.com/admin/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"rkrazondia@gmail.com","password":"RKRAZONDIA"}' \\
  -s

echo ""
echo "=== Testing uppercase email RKRAZONDIA@gmail.com ==="
curl -X POST https://admin.luplive.com/admin/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"RKRAZONDIA@gmail.com","password":"RKRAZONDIA"}' \\
  -s
`;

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
