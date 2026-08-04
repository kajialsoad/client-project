const { Client } = require('ssh2');

const conn = new Client();

conn
  .on('ready', () => {
    const command = [
      "echo '---SSH DIR---'",
      'ls -la ~/.ssh || true',
      "echo '---SSH TEST---'",
      'ssh -T -o StrictHostKeyChecking=no git@github.com || true',
    ].join(' && ');

    conn.exec(command, (err, stream) => {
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
    });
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
