const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Obtaining SSL Certificates for Game Servers ==="

# First, disable the SSL configs temporarily to avoid nginx errors
rm -f /etc/nginx/sites-enabled/teenpatti
rm -f /etc/nginx/sites-enabled/roulette
rm -f /etc/nginx/sites-enabled/ferrywheel

# Reload nginx
systemctl reload nginx

echo ""
echo "=== Getting SSL Certificate for TeenPatti ==="
certbot certonly --nginx -d teenpatti.luplive.com --non-interactive --agree-tos --email admin@luplive.com

echo ""
echo "=== Getting SSL Certificate for Roulette ==="
certbot certonly --nginx -d roulette.luplive.com --non-interactive --agree-tos --email admin@luplive.com

echo ""
echo "=== Getting SSL Certificate for FerryWheel ==="
certbot certonly --nginx -d ferrywheel.luplive.com --non-interactive --agree-tos --email admin@luplive.com

echo ""
echo "=== Re-enabling Nginx configs ==="
ln -sf /etc/nginx/sites-available/teenpatti /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/roulette /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/ferrywheel /etc/nginx/sites-enabled/

echo ""
echo "=== Testing Nginx Configuration ==="
nginx -t

echo ""
echo "=== Reloading Nginx ==="
systemctl reload nginx

echo ""
echo "=== Listing SSL Certificates ==="
certbot certificates
`;

conn.on('ready', () => {
  console.log('✅ Connected to server...\n');
  conn.exec(commands, (err, stream) => {
    if (err) {
      console.error('❌ Error:', err);
      throw err;
    }
    stream.on('close', (code, signal) => {
      console.log('\n✅ SSL certificates obtained and nginx reloaded');
      conn.end();
    })
    .on('data', (data) => {
      process.stdout.write(data.toString());
    })
    .stderr.on('data', (data) => {
      process.stderr.write(data.toString());
    });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});

conn.on('error', (err) => {
  console.error('❌ Connection Error:', err.message);
});
