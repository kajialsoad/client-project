const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== PM2 List ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 list

echo ""
echo "=== PM2 Info for each process ==="
for id in 0 1 2 3 4 5 6; do
  echo "--- Process $id Info ---"
  /root/.nvm/versions/node/v18.20.2/bin/pm2 show $id | grep -E "name|status|restarts|script path|script args|interpreter|exec mode"
done

echo ""
echo "=== Logs for teenpatti-backend (Process 6) ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 logs teenpatti-backend --lines 40 --nostream

echo ""
echo "=== Check config and scripts ==="
ls -l /var/www/Lup/teenpatti/backend/
`;

conn
  .on('ready', () => {
    console.log('Connected to server. Inspecting PM2 details...\n');
    conn.exec(script, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          console.log('\n=== PM2 Inspection Completed ===');
          conn.end();
          process.exitCode = code || 0;
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => process.stderr.write(data.toString()));
    });
  })
  .on('error', (err) => {
    console.error('Connection error:', err);
    process.exitCode = 1;
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#',
  });
