const { Client } = require('ssh2');

const conn = new Client();

const commands = [
  'cd /var/www/Lup',
  'echo "=== Current Branch ==="',
  'git branch --show-current',
  'echo "=== Git Status Short ==="',
  'git status -s | head -n 10',
  'echo "=== Total modified files ==="',
  'git status -s | wc -l'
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
