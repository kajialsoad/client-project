const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== NGINX ERROR LOG ==="
tail -n 100 /var/log/nginx/error.log

echo ""
echo "=== NGINX ACCESS LOG ==="
tail -n 50 /var/log/nginx/access.log
`;

conn
  .on('ready', () => {
    conn.exec(script, (err, stream) => {
      if (err) throw err;
      stream
        .on('close', () => conn.end())
        .on('data', (data) => process.stdout.write(data))
        .stderr.on('data', (data) => process.stderr.write(data));
    });
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'Munna@301Vps',
  });
