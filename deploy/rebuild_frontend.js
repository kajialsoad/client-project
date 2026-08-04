const { Client } = require('ssh2');
const conn = new Client();

const commands = `
cd /var/www/Lup/admin/frontend
export NODE_OPTIONS="--max-old-space-size=4096"
/root/.nvm/versions/node/v18.20.2/bin/npm run build
echo "=== Build done, checking files ==="
ls build/
echo "=== Copying to public ==="
rm -rf /var/www/Lup/admin/backend/public/*
cp -r build/* /var/www/Lup/admin/backend/public/
echo "=== Public folder now ==="
ls /var/www/Lup/admin/backend/public/
echo "=== DONE ==="
`;

conn.on('ready', () => {
  console.log('SSH connected, starting rebuild...');
  conn.exec(commands, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      console.log('Done!');
      conn.end();
    })
    .on('data', (data) => { process.stdout.write(data); })
    .stderr.on('data', (data) => { process.stderr.write(data); });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});
