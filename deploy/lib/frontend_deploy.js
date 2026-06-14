const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { Client } = require('ssh2');
const {
  ROOT_DIR,
  REMOTE_ROOT,
  SSH_CONFIG,
  getDeployBranch,
  quoteRemote,
  buildRemoteHardSyncCommand,
  pullLocalBranch,
} = require('./remote_git_sync');

const NPM_BIN = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const ALL_FRONTENDS = [
  {
    name: 'Admin',
    localDir: path.join(ROOT_DIR, 'admin', 'frontend'),
    buildDir: path.join(ROOT_DIR, 'admin', 'frontend', 'build'),
    remotePublicDir: `${REMOTE_ROOT}/admin/backend/public`,
  },
  {
    name: 'Agency',
    localDir: path.join(ROOT_DIR, 'agency', 'frontend'),
    buildDir: path.join(ROOT_DIR, 'agency', 'frontend', 'build'),
    remotePublicDir: `${REMOTE_ROOT}/agency/backend/public`,
  },
  {
    name: 'Host',
    localDir: path.join(ROOT_DIR, 'host', 'frontend'),
    buildDir: path.join(ROOT_DIR, 'host', 'frontend', 'build'),
    remotePublicDir: `${REMOTE_ROOT}/host/backend/public`,
  },
];

function runLocal(command, cwd, label) {
  console.log(`\n[LOCAL] ${label}`);
  execSync(command, {
    cwd,
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_OPTIONS: '--max-old-space-size=4096',
      GENERATE_SOURCEMAP: 'false',
      CI: 'false',
    },
  });
}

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

function getSftp(conn) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => (err ? reject(err) : resolve(sftp)));
  });
}

function fastPut(sftp, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    sftp.fastPut(localPath, remotePath, (err) => (err ? reject(err) : resolve()));
  });
}

async function ensureRemoteDir(conn, remoteDir) {
  await execRemote(conn, `mkdir -p ${quoteRemote(remoteDir)}`);
}

async function uploadDirectory(conn, sftp, localDir, remoteDir, options = {}) {
  const { clean = false } = options;

  if (!fs.existsSync(localDir)) {
    throw new Error(`Build directory missing: ${localDir}`);
  }

  await ensureRemoteDir(conn, remoteDir);
  if (clean) {
    await execRemote(
      conn,
      `find ${quoteRemote(remoteDir)} -mindepth 1 -maxdepth 1 -exec rm -rf {} +`,
      `Cleaning ${remoteDir}`
    );
  }

  const entries = fs.readdirSync(localDir, { withFileTypes: true });
  for (const entry of entries) {
    const localPath = path.join(localDir, entry.name);
    const remotePath = path.posix.join(remoteDir, entry.name);

    if (entry.isDirectory()) {
      await ensureRemoteDir(conn, remotePath);
      await uploadDirectory(conn, sftp, localPath, remotePath);
      continue;
    }

    await fastPut(sftp, localPath, remotePath);
  }
}

function resolveFrontends(selectedNames) {
  if (!selectedNames || selectedNames.length === 0) {
    return ALL_FRONTENDS;
  }

  const normalized = selectedNames.map((name) => name.toLowerCase());
  const selected = ALL_FRONTENDS.filter((frontend) =>
    normalized.includes(frontend.name.toLowerCase())
  );

  if (selected.length === 0) {
    throw new Error(`Unknown frontend target(s): ${selectedNames.join(', ')}`);
  }

  return selected;
}

async function buildFrontends(frontends) {
  for (const frontend of frontends) {
    runLocal(`${NPM_BIN} install --legacy-peer-deps`, frontend.localDir, `${frontend.name} frontend dependencies`);
    runLocal(`${NPM_BIN} run build`, frontend.localDir, `${frontend.name} frontend build`);

    const indexPath = path.join(frontend.buildDir, 'index.html');
    if (!fs.existsSync(indexPath)) {
      throw new Error(`${frontend.name} build failed: ${indexPath} not found`);
    }
  }
}

async function uploadFrontends(conn, frontends) {
  const sftp = await getSftp(conn);
  for (const frontend of frontends) {
    console.log(`\nUploading ${frontend.name} frontend build...`);
    await uploadDirectory(conn, sftp, frontend.buildDir, frontend.remotePublicDir, { clean: true });

    await execRemote(
      conn,
      `test -f ${quoteRemote(path.posix.join(frontend.remotePublicDir, 'index.html'))}`,
      `${frontend.name} remote index.html verification`
    );
  }
}

async function deployFrontends(options = {}) {
  const branch = getDeployBranch();
  const frontends = resolveFrontends(options.targets);
  const syncBackend = options.syncBackend !== false;
  const reloadNginx = options.reloadNginx !== false;

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`  STEP 0: SYNC LOCAL BRANCH (${branch})`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  pullLocalBranch(branch);

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  STEP 1: BUILD LATEST FRONTENDS');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  await buildFrontends(frontends);

  const conn = await connect();
  try {
    console.log('\n✅ Connected to server');

    if (syncBackend) {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`  STEP 2: REMOTE GIT HARD SYNC (${branch})`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      await execRemote(conn, buildRemoteHardSyncCommand(branch), 'Hard syncing remote repository');
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 3: UPLOAD LATEST FRONTEND BUILDS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await uploadFrontends(conn, frontends);

    if (reloadNginx) {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('  STEP 4: RELOAD NGINX');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      await execRemote(
        conn,
        'nginx -t && systemctl reload nginx',
        'Reloading nginx'
      );
    }

    console.log('\n✅ Frontend deploy complete.');
    for (const frontend of frontends) {
      if (frontend.name === 'Admin') {
        console.log('  ✓ https://admin.luplive.com');
      } else if (frontend.name === 'Agency') {
        console.log('  ✓ https://agency.luplive.com');
      } else if (frontend.name === 'Host') {
        console.log('  ✓ https://host.luplive.com');
      }
    }
  } finally {
    conn.end();
  }
}

module.exports = {
  ALL_FRONTENDS,
  deployFrontends,
  buildFrontends,
  uploadFrontends,
};
