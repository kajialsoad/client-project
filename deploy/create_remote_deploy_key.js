const { Client } = require('ssh2');

const conn = new Client();

const command = [
  'mkdir -p ~/.ssh',
  'chmod 700 ~/.ssh',
  '[ -f ~/.ssh/id_ed25519_lup_deploy ] || ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519_lup_deploy -N "" -C "lup-deploy-key"',
  'printf "Host github-lup\\n  HostName github.com\\n  User git\\n  IdentityFile ~/.ssh/id_ed25519_lup_deploy\\n  IdentitiesOnly yes\\n  StrictHostKeyChecking no\\n" > ~/.ssh/config',
  'chmod 600 ~/.ssh/config',
  'cat ~/.ssh/id_ed25519_lup_deploy.pub',
].join(' && ');

conn
  .on('ready', () => {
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
