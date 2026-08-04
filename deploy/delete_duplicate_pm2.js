const { Client } = require('ssh2');

const conn = new Client();

const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';

const script = `
echo "=== Deleting duplicate teenpatti-backend process (ID 6) ==="
${PM2_BIN} delete teenpatti-backend

echo "=== Saving PM2 configurations ==="
${PM2_BIN} save

echo ""
echo "=== Updated PM2 List ==="
${PM2_BIN} status
`;

conn
  .on('ready', () => {
    console.log('Connected to server. Deleting duplicate process...\n');
    conn.exec(script, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          console.log('\n=== PM2 Cleanup Completed ===');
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
