const { Client } = require('ssh2');

console.log('=== Enabling GZIP Compression for subdomains on Remote Server ===\n');

const commands = `
echo "=== 1. Checking Nginx files ==="
cat /etc/nginx/sites-available/agency | head -n 35

echo ""
echo "=== 2. Injecting GZIP configuration into agency ==="
# We will insert the gzip settings inside the server { block
# We can do this using a python script on the server for robust replacement

python3 -c "
with open('/etc/nginx/sites-available/agency', 'r') as f:
    content = f.read()

gzip_settings = '''
    # GZIP Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_types text/plain text/css text/xml application/json application/javascript application/xml+rss application/atom+xml image/svg+xml;
'''

if 'gzip on;' not in content:
    # Insert right after the ssl_ciphers or server_name or root directive
    if 'root ' in content:
        parts = content.split('root ', 1)
        content = parts[0] + 'root ' + parts[1].replace(';', ';' + gzip_settings, 1)
        with open('/etc/nginx/sites-available/agency', 'w') as f:
            f.write(content)
        print('✅ Gzip injected into agency')
    else:
        print('❌ Root directive not found in agency')
else:
    print('ℹ️ Gzip already enabled in agency')
"

echo ""
echo "=== 3. Injecting GZIP configuration into host ==="
python3 -c "
with open('/etc/nginx/sites-available/host.luplive.com', 'r') as f:
    content = f.read()

gzip_settings = '''
    # GZIP Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_types text/plain text/css text/xml application/json application/javascript application/xml+rss application/atom+xml image/svg+xml;
'''

if 'gzip on;' not in content:
    if 'root ' in content:
        parts = content.split('root ', 1)
        content = parts[0] + 'root ' + parts[1].replace(';', ';' + gzip_settings, 1)
        with open('/etc/nginx/sites-available/host.luplive.com', 'w') as f:
            f.write(content)
        print('✅ Gzip injected into host')
    else:
        print('❌ Root directive not found in host')
else:
    print('ℹ️ Gzip already enabled in host')
"

echo ""
echo "=== 4. Testing Nginx Config ==="
nginx -t

echo ""
echo "=== 5. Reloading Nginx ==="
systemctl reload nginx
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
            console.log('\n=== GZIP Setup Script Completed ===');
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
