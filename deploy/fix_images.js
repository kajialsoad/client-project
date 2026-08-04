const { Client } = require('ssh2');
const conn = new Client();
const commands = `
echo "Copying images to backend storage..."
cp -n /var/www/Lup/admin/frontend/src/assets/images/* /var/www/Lup/admin/backend/storage/ 2>/dev/null || true
cp -n /var/www/Lup/admin/frontend/src/assets/images/male.png /var/www/Lup/admin/backend/storage/male.png
cp -n /var/www/Lup/admin/frontend/src/assets/images/male.png /var/www/Lup/admin/backend/storage/female.png
ls -la /var/www/Lup/admin/backend/storage | grep male
ls -la /var/www/Lup/admin/backend/storage | grep female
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