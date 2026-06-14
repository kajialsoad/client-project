const { Client } = require('ssh2');
const {
  SSH_CONFIG,
  getDeployBranch,
  buildRemoteHardSyncCommand,
} = require('./lib/remote_git_sync');

console.log('=== Git Pull and Restart Admin Backend ===\n');

const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';
const branch = getDeployBranch();

const conn = new Client();

conn.on('ready', () => {
  console.log(`Connected to server\nBranch: ${branch}\n`);

  const commands = [
    buildRemoteHardSyncCommand(branch),
    'echo "=== Installing admin backend dependencies ==="',
    'cd /var/www/Lup/admin/backend && npm install --omit=dev',
    'echo "=== Restarting admin backend ==="',
    `${PM2_BIN} restart admin-backend`,
    'sleep 3',
    `${PM2_BIN} list | grep admin-backend`,
    'echo "✓ Admin backend synced from GitHub and restarted"',
  ].join(' ; ');

  conn.exec(commands, (err, stream) => {
    if (err) {
      console.error('Error:', err);
      conn.end();
      process.exitCode = 1;
      return;
    }

    stream
      .on('close', (code) => {
        console.log('\n=== Done ===');
        console.log('Exit code:', code);
        conn.end();
        process.exitCode = code || 0;
      })
      .on('data', (data) => process.stdout.write(data.toString()))
      .stderr.on('data', (data) => process.stderr.write(data.toString()));
  });
}).on('error', (err) => {
  console.error('Connection error:', err.message);
  process.exitCode = 1;
}).connect(SSH_CONFIG);
