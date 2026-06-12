const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== Disabling HTTP/2 in Nginx default site configuration ==="
sed -i 's/listen 443 ssl http2;/listen 443 ssl;/g' /etc/nginx/sites-available/default
sed -i 's/listen \\[::\\]:443 ssl http2;/listen \\[::\\]:443 ssl;/g' /etc/nginx/sites-available/default

echo ""
echo "=== Testing Nginx configuration ==="
nginx -t

echo ""
echo "=== Reloading Nginx ==="
systemctl reload nginx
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
