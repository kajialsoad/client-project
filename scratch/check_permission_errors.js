const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== Search for permission denied in Nginx error log ==="
grep -i "permission denied" /var/log/nginx/error.log || echo "No 'permission denied' found"

echo ""
echo "=== Search for temp in Nginx error log ==="
grep -i "temp" /var/log/nginx/error.log || echo "No 'temp' found"

echo ""
echo "=== Check ownership and permissions of Nginx proxy directory ==="
ls -ld /var/lib/nginx /var/lib/nginx/proxy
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
