const { Client } = require('ssh2');
const conn = new Client();

const script = `
echo "=== Adding 'follower' to nginx mobile API routes ==="
echo ""

# Backup current config
cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup.\$(date +%Y%m%d_%H%M%S)

# Add 'follower' to the mobile API routes regex
sed -i 's/|fakeComment|/|fakeComment|follower|/g' /etc/nginx/sites-available/default

echo "Updated nginx config:"
grep -A 2 "Mobile App API Routes" /etc/nginx/sites-available/default | head -5

echo ""
echo "Testing nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    echo ""
    echo "Reloading nginx..."
    systemctl reload nginx
    echo "✓ Nginx reloaded successfully!"
else
    echo "✗ Nginx config test failed! Restoring backup..."
    cp /etc/nginx/sites-available/default.backup.* /etc/nginx/sites-available/default
fi
`;

conn.on('ready', () => {
  conn.exec(script, (err, stream) => {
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
