const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Checking PM2 Running Processes ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 list

echo ""
echo "=== Checking Game Server Ports ==="
netstat -tuln | grep -E "5001|5002|5003|5004|5005"

echo ""
echo "=== Checking Node Processes ==="
ps aux | grep node | grep -v grep
`;

conn.on('ready', () => {
  console.log('✅ Connected to server...\n');
  conn.exec(commands, (err, stream) => {
    if (err) {
      console.error('❌ Error:', err);
      throw err;
    }
    stream.on('close', (code, signal) => {
      console.log('\n✅ Command execution completed');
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
