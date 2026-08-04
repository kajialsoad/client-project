const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Checking Follow API Route Configuration ==="
echo ""
echo "1. Check if route is properly mounted:"
grep -n "follower" /var/www/Lup/admin/backend/route.js
echo ""
echo "2. Check nginx configuration for /api/ prefix:"
cat /etc/nginx/sites-available/admin.luplive.com | grep -A 10 "location /api"
echo ""
echo "3. Test POST endpoint directly on server:"
curl -X POST http://localhost:5000/follower/followUnfollow \\
  -H "Content-Type: application/json" \\
  -H "key: BS67Rfb0Tf" \\
  -d '{"fromUserId":"test","toUserId":"test"}' \\
  -w "\\nHTTP Status: %{http_code}\\n"
echo ""
echo "4. Test GET legacy endpoint:"
curl -X GET "http://localhost:5000/follower/followUnfollow?fromUserId=test&toUserId=test&liveStreamingId=" \\
  -H "key: BS67Rfb0Tf" \\
  -w "\\nHTTP Status: %{http_code}\\n"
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
