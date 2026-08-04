const { Client } = require('ssh2');

console.log('=== Obtaining Proper SSL Certificates for Agency and Host Subdomains ===\n');

const commands = `
echo "=== 1. Checking Nginx status ==="
systemctl status nginx --no-pager | head -n 5

echo ""
echo "=== 2. Obtaining SSL Certificate for agency.luplive.com ==="
# We run certbot with --nginx. It will verify agency.luplive.com and automatically configure the Nginx block to use it.
certbot --nginx -d agency.luplive.com --non-interactive --agree-tos --email admin@luplive.com --redirect || echo "Certbot failed for agency.luplive.com"

echo ""
echo "=== 3. Obtaining SSL Certificate for host.luplive.com ==="
# We run certbot with --nginx. It will verify host.luplive.com and automatically configure the Nginx block to use it.
certbot --nginx -d host.luplive.com --non-interactive --agree-tos --email admin@luplive.com --redirect || echo "Certbot failed for host.luplive.com"

echo ""
echo "=== 4. Verifying Nginx configurations ==="
nginx -t

echo ""
echo "=== 5. Reloading Nginx ==="
systemctl reload nginx

echo ""
echo "=== 6. Listing All SSL Certificates ==="
certbot certificates
`;

const conn = new Client();
conn.on('ready', () => {
    console.log('Connected to server via SSH\n');
    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('❌ Error executing commands:', err);
            conn.end();
            return;
        }
        stream.on('close', (code) => {
            console.log('\n=== SSL Setup Script Completed ===');
            console.log('Exit code:', code);
            conn.end();
        }).on('data', (data) => {
            process.stdout.write(data.toString());
        }).stderr.on('data', (data) => {
            process.stderr.write(data.toString());
        });
    });
}).on('error', (err) => {
    console.error('❌ SSH Connection error:', err.message);
}).connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#'
});
