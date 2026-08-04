const { Client } = require('ssh2');
const conn = new Client();
const commands = `
echo "=== Attempting to fix DB using php artisan ==="
cd /var/www/Lup/admin/backend
php artisan db:seed --class=DatabaseSeeder || true
mysql -u root -p'LupAdmin@2024#Secure#' -e "USE sql_funint_site; ALTER TABLE users MODIFY userid VARCHAR(255);" || true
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