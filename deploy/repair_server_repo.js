const { Client } = require('ssh2');
const {
  SSH_CONFIG,
  getDeployBranch,
  buildRemoteHardSyncCommand,
} = require('./lib/remote_git_sync');

const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';
const branch = getDeployBranch();

console.log('=== Repair Server Repository (permanent old-code fix) ===\n');
console.log(`Branch: ${branch}\n`);

function execRemote(conn, command, label) {
  return new Promise((resolve, reject) => {
    if (label) {
      console.log(`\n[REMOTE] ${label}`);
    }

    conn.exec(command, (err, stream) => {
      if (err) {
        reject(err);
        return;
      }

      let stderr = '';
      stream
        .on('close', (code) => {
          if (code === 0) {
            resolve();
          } else {
            reject(new Error(`Remote command failed (${code}): ${stderr}`));
          }
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => {
          const text = data.toString();
          stderr += text;
          process.stderr.write(text);
        });
    });
  });
}

async function main() {
  const conn = new Client();

  await new Promise((resolve, reject) => {
    conn
      .on('ready', resolve)
      .on('error', reject)
      .connect(SSH_CONFIG);
  });

  try {
    console.log('Connected to server\n');

    await execRemote(
      conn,
      [
        'cd /var/www/Lup',
        'echo "=== Clearing deploy stashes (old code pile) ==="',
        'git stash clear || true',
        buildRemoteHardSyncCommand(branch),
        'echo "=== Reinstall backend dependencies ==="',
        'cd admin/backend && npm install --omit=dev',
        'cd /var/www/Lup/agency/backend && npm install --omit=dev',
        'cd /var/www/Lup/host/backend && npm install --omit=dev',
        'echo "=== Restart PM2 services ==="',
        `${PM2_BIN} restart admin-backend`,
        `${PM2_BIN} restart agency`,
        `${PM2_BIN} restart host`,
        'sleep 3',
        `${PM2_BIN} list | grep -E "admin-backend|agency|host"`,
      ].join(' ; '),
      'Repair server repo and restart services'
    );

    console.log('\n✅ Server repo repaired. GitHub is now the only source of backend code.');
    console.log('For admin/agency/host UI updates, run: node deploy/deploy_all_services.js');
  } catch (error) {
    console.error('\n❌ Repair failed:', error.message);
    process.exitCode = 1;
  } finally {
    conn.end();
  }
}

main();
