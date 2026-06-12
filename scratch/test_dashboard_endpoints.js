const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== Test /dashboard ==="
curl -i http://127.0.0.1:5000/dashboard

echo ""
echo "=== Test /dashboard/analytic?type=user&startDate=2026-06-01&endDate=2026-06-11 ==="
curl -i "http://127.0.0.1:5000/dashboard/analytic?type=user&startDate=2026-06-01&endDate=2026-06-11"
`;

conn
  .on('ready', () => {
    conn.exec(script, (err, stream) => {
      if (err) throw err;
      stream
        .on('close', () => conn.end())
        .on('data', (data) => process.stdout.write(data))
        .stderr.on('data', (data) => process.stderr.write(data));
    });
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'Munna@301Vps',
  });
