const { Client } = require('ssh2');
const {
  SSH_CONFIG,
  REMOTE_ROOT,
  getDeployBranch,
  quoteRemote,
  buildRemoteHardSyncCommand,
} = require('./lib/remote_git_sync');

console.log('=== Backend Deployment (GitHub source of truth) ===\n');

const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';
const REMOTE_BACKEND_DIR = `${REMOTE_ROOT}/admin/backend`;
const branch = getDeployBranch();

function connect() {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn.on('ready', () => resolve(conn)).on('error', reject).connect(SSH_CONFIG);
  });
}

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
  let conn;

  try {
    conn = await connect();
    console.log(`✅ Connected to server\nBranch: ${branch}`);

    await execRemote(conn, buildRemoteHardSyncCommand(branch), 'Hard sync admin backend from GitHub');

    await execRemote(
      conn,
      `cd ${quoteRemote(REMOTE_BACKEND_DIR)} && npm install --omit=dev`,
      'Installing backend dependencies'
    );

    await execRemote(
      conn,
      [
        `${PM2_BIN} restart admin-backend`,
        'sleep 3',
        `${PM2_BIN} list | grep admin-backend`,
        `${PM2_BIN} logs admin-backend --lines 15 --nostream`,
      ].join(' ; '),
      'Restarting admin backend'
    );

    console.log('\n=== Deployment Complete ===');
    console.log('✅ Admin backend now matches GitHub exactly.');
  } catch (err) {
    console.error('\n❌ Deployment failed:', err.message);
    process.exitCode = 1;
  } finally {
    if (conn) {
      conn.end();
    }
  }
}

main();
