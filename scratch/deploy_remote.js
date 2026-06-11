const { Client } = require('ssh2');

const conn = new Client();

const commands = [
  'cd /var/www/Lup',
  'echo "=== Stashing remote changes ==="',
  'git stash',
  'echo "=== Pulling latest changes from branch lupliveas-source-only ==="',
  'git pull origin lupliveas-source-only',
  'echo "=== PM2 Restarting backend services ==="',
  '/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin-backend agency host',
  'echo "=== PM2 Status ==="',
  '/root/.nvm/versions/node/v18.20.2/bin/pm2 list'
].join(' && ');

conn
  .on('ready', () => {
    console.log('Connected to server. Running deployment...\n');
    conn.exec(commands, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          console.log('\n=== Remote Deployment Completed ===');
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
