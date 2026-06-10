const { Client } = require('ssh2');

const conn = new Client();

const commands = [
  'cd /var/www/Lup',
  'echo "=== Remote URLs ==="',
  'git remote -v',
  'echo "=== SSH Test to GitHub ==="',
  'ssh -T git@github.com || true',
  'echo "=== SSH Test to github-lup ==="',
  'ssh -T git@github-lup || true'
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
