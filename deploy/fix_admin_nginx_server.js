const { Client } = require('ssh2');

console.log('=== Updating Nginx for Admin Panel on Server ===\n');

const conn = new Client();

const commands = `
python3 -c '
with open("/etc/nginx/sites-available/default", "r") as f:
    content = f.read()

# Replace the location regex block for admin.luplive.com
old_pattern = "location ~ ^/(user|badge|tag|"
if old_pattern in content:
    # Update to include admin and staff
    content = content.replace(
        "location ~ ^/(user|badge|tag|",
        "location ~ ^/(admin|staff|user|badge|tag|"
    )

with open("/etc/nginx/sites-available/default", "w") as f:
    f.write(content)

print("Nginx config updated in memory.")
'

echo "Testing nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    echo "Reloading nginx..."
    systemctl reload nginx
    echo "✅ Nginx reloaded successfully!"
else
    echo "❌ Nginx syntax check failed!"
fi

echo ""
echo "Testing POST /admin/login endpoint..."
curl -s -X POST https://admin.luplive.com/admin/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"alsadmunna12@gmail.com","password":"test"}' | head -c 200
echo ""
`;

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', (code) => {
            console.log('\n=== Done ===');
            conn.end();
        }).on('data', (data) => {
            process.stdout.write(data.toString());
        }).stderr.on('data', (data) => {
            process.stderr.write(data.toString());
        });
    });
}).on('error', (err) => {
    console.error('Connection error:', err.message);
}).connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#'
});
