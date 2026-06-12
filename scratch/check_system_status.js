const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== Nginx Syntax Check ==="
nginx -t

echo ""
echo "=== Nginx Systemd Logs ==="
journalctl -u nginx -n 30 --no-pager

echo ""
echo "=== Checking access.log for ERR_HTTP2 ==="
tail -n 20 /var/log/nginx/access.log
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
