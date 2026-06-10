const { Client } = require('ssh2');

const conn = new Client();

const commands = [
  'cd /var/www/Lup',
  'echo "=== Stashing server changes ==="',
  'git stash',
  'echo "=== Checkout branch ==="',
  'git checkout lupliveas-source-only',
  'echo "=== Pulling latest changes ==="',
  'git pull origin lupliveas-source-only',
  'echo "=== Last commit ==="',
  'git log -n 1 --oneline'
].join(' && ');

conn
  .on('ready', () => {
    console.log('Connected to server. Executing git pull...\n');
    conn.exec(commands, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          console.log('\n=== Git Pull Completed ===');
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
