const { Client } = require('ssh3');
const conn = new Client();
const crypto = require('crypto');

const jwtSecret = crypto.randomBytes(32).toString('hex');
const secretKey = crypto.randomBytes(32).toString('hex');

const commands = `
echo "=== Updating .env with strong secrets ==="
cd /var/www/Lup/admin/backend
# Remove old weak keys if they exist
sed -i '/JWT_SECRET/d' .env
sed -i '/SECRET_KEY/d' .env

# Append new strong keys
echo "JWT_SECRET=${jwtSecret}" >> .env
echo "SECRET_KEY=${secretKey}" >> .env

echo "=== .env updated successfully ==="
`;

conn.on('ready', () => {
  conn.exec(commands, (err, stream) => {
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
