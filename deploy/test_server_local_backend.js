const { Client } = require('ssh2');

const conn = new Client();

const commands = `
echo "=== Testing localhost:5000/admin/login directly ==="
curl -X POST http://localhost:5000/admin/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"alsadmunna12@gmail.com","password":"test"}'

echo ""
echo ""
echo "=== Testing localhost:5000/staff/login directly ==="
curl -X POST http://localhost:5000/staff/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"test@test.com","password":"test"}'
`;

conn.on('ready', () => {
    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', () => {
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
