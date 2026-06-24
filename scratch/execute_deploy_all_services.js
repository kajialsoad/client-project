const { Client } = require('g:/Lup-main/deploy/node_modules/ssh2');

const conn = new Client();

const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';

const commands = [
  'cd /var/www/Lup',
  'echo "=== Pulling Latest Code ==="',
  'git stash',
  'git pull origin lupliveas-source-only',
  'cd /var/www/Lup/admin/frontend',
  'echo "=== Building Admin Frontend ==="',
  'npm run build',
  'echo "=== Copying Admin Frontend Build ==="',
  'rm -rf ../backend/public/*',
  'cp -r build/* ../backend/public/',
  'echo "=== Restarting PM2 Services ==="',
  `${PM2_BIN} restart admin-backend`,
  `${PM2_BIN} restart agency`,
  `${PM2_BIN} restart host`,
  'sleep 3',
  'echo "=== PM2 Status ==="',
  `${PM2_BIN} list`,
  'echo "=== Admin Backend Logs ==="',
  `${PM2_BIN} logs admin-backend --lines 30 --nostream`
].join(' && ');

conn
  .on('ready', () => {
    console.log('Connected to server. Running deploy all services...\n');
    conn.exec(commands, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          console.log('\n=== Deploy All Services Completed ===');
          console.log('Exit code:', code);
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
    password: 'Munna@301Vps',
  });
