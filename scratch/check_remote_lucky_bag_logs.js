const { Client } = require('ssh2');

const conn = new Client();

const commands = [
  'echo "=== Out Logs for luckyBag ==="',
  'grep -C 3 -i "luckyBag" /root/.pm2/logs/admin-backend-out.log || true',
  'echo "=== Error Logs for luckyBag ==="',
  'grep -C 3 -i "luckyBag" /root/.pm2/logs/admin-backend-error.log || true'
].join(' && ');

conn
  .on('ready', () => {
    conn.exec(commands, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          conn.end();
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => process.stderr.write(data.toString()));
    });
  })
  .on('error', (err) => {
    console.error('Connection error:', err);
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'Munna@301Vps',
  });
