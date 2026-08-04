const { Client } = require('ssh2');

const conn = new Client();

conn
  .on('ready', () => {
    conn.exec(
      "cd /var/www/Lup && echo '=== BRANCH ===' && git branch && echo '=== STATUS ===' && git status && echo '=== RECENT COMMITS ===' && git log -n 5 --oneline",
      (err, stream) => {
        if (err) {
          console.error(err);
          conn.end();
          process.exitCode = 1;
          return;
        }

        stream
          .on('close', (code) => {
            conn.end();
            process.exitCode = code || 0;
          })
          .on('data', (data) => process.stdout.write(data.toString()))
          .stderr.on('data', (data) => process.stderr.write(data.toString()));
      }
    );
  })
  .on('error', (err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#',
  });
