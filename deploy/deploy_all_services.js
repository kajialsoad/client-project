const { Client } = require('ssh2');
const {
  REMOTE_ROOT,
  SSH_CONFIG,
  getDeployBranch,
  quoteRemote,
  buildRemoteHardSyncCommand,
  pullLocalBranch,
} = require('./lib/remote_git_sync');
const { ALL_FRONTENDS, buildFrontends, uploadFrontends } = require('./lib/frontend_deploy');
const { buildRestartServicesCommand, buildVerifyDeploymentCommand } = require('./lib/service_restart');

console.log('=== Deploy All Services (Admin + Agency + Host) ===\n');
console.log('Flow: pull -> build frontends -> server git sync -> npm install -> upload UI -> restart PM2 + nginx\n');

const DEPLOY_BRANCH = getDeployBranch();

const BACKENDS = [
  { name: 'Admin', remoteInstallDir: `${REMOTE_ROOT}/admin/backend` },
  { name: 'Agency', remoteInstallDir: `${REMOTE_ROOT}/agency/backend` },
  { name: 'Host', remoteInstallDir: `${REMOTE_ROOT}/host/backend` },
];

function connect() {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn.on('ready', () => resolve(conn)).on('error', reject).connect(SSH_CONFIG);
  });
}

function execRemote(conn, command, label) {
  return new Promise((resolve, reject) => {
    if (label) console.log(`\n[REMOTE] ${label}`);
    conn.exec(command, (err, stream) => {
      if (err) return reject(err);
      let stderr = '';
      stream
        .on('close', (code) => {
          if (code === 0) resolve();
          else reject(new Error(`Remote command failed (${code}): ${stderr}`));
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => {
          stderr += data.toString();
          process.stderr.write(data.toString());
        });
    });
  });
}

async function main() {
  let conn;
  try {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`  STEP 0: SYNC LOCAL BRANCH (${DEPLOY_BRANCH})`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    pullLocalBranch(DEPLOY_BRANCH);

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 1: BUILD LATEST FRONTENDS (Admin + Agency + Host)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await buildFrontends(ALL_FRONTENDS);

    conn = await connect();
    console.log('\n✅ Connected to server');

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`  STEP 2: REMOTE GIT HARD SYNC (${DEPLOY_BRANCH})`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await execRemote(conn, buildRemoteHardSyncCommand(DEPLOY_BRANCH), 'Hard syncing remote repository');

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 3: INSTALL BACKEND DEPS (Admin + Agency + Host)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    for (const backend of BACKENDS) {
      await execRemote(
        conn,
        `cd ${quoteRemote(backend.remoteInstallDir)} && npm install --omit=dev`,
        `${backend.name} backend npm install`
      );
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 4: UPLOAD LATEST FRONTEND BUILDS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await uploadFrontends(conn, ALL_FRONTENDS);

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 5: RESTART PM2 (admin-backend, agency, host) + NGINX');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await execRemote(conn, buildRestartServicesCommand(), 'Restarting all services');

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 6: VERIFY DEPLOYMENT');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await execRemote(conn, buildVerifyDeploymentCommand(), 'Verifying deployed sites');

    console.log('\n✅ DEPLOYMENT COMPLETE');
    console.log('Backend source: GitHub origin/' + DEPLOY_BRANCH);
    console.log('Frontend source: latest local build upload');
    console.log('  ✓ https://admin.luplive.com');
    console.log('  ✓ https://agency.luplive.com');
    console.log('  ✓ https://host.luplive.com');
    console.log('\nTip: hard refresh browser (Ctrl+F5) if UI still looks cached.');
  } catch (error) {
    console.error('\n❌ Deployment failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (conn) conn.end();
  }
}

main();
