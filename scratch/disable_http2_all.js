const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== Disabling HTTP/2 globally in all Nginx configurations ==="
for file in /etc/nginx/sites-available/*; do
  if [ -f "$file" ]; then
    echo "Processing $file..."
    sed -i 's/ssl http2/ssl/g' "$file"
  fi
done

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
