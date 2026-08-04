/**
 * Quick fix deploy: BD/Reseller/CoinSeller CORS Config + admin CORS origins
 */
const { Client } = require('ssh2');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const REMOTE_ROOT = '/var/www/Lup';
const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';
const NPM_BIN = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#',
};

const FRONTENDS = [
  {
    name: 'BD',
    localDir: path.join(ROOT_DIR, 'bd', 'frontend'),
    buildDir: path.join(ROOT_DIR, 'bd', 'frontend', 'build'),
    remotePublicDir: `${REMOTE_ROOT}/bd/backend/public`,
  },
  {
    name: 'Reseller',
    localDir: path.join(ROOT_DIR, 'reseller', 'frontend'),
    buildDir: path.join(ROOT_DIR, 'reseller', 'frontend', 'build'),
    remotePublicDir: `${REMOTE_ROOT}/reseller/backend/public`,
  },
  {
    name: 'CoinSeller',
    localDir: path.join(ROOT_DIR, 'coinseller', 'frontend'),
    buildDir: path.join(ROOT_DIR, 'coinseller', 'frontend', 'build'),
    remotePublicDir: `${REMOTE_ROOT}/coinseller/backend/public`,
  },
];

function runLocal(cmd, cwd, label) {
  console.log(`\n▶ ${label}`);
  execSync(cmd, { cwd, stdio: 'inherit', shell: true });
}

function connect() {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn
      .on('ready', () => resolve(conn))
      .on('error', reject)
      .connect(SSH_CONFIG);
  });
}

function getSftp(conn) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => (err ? reject(err) : resolve(sftp)));
  });
}

function execRemote(conn, command, label) {
  return new Promise((resolve, reject) => {
    console.log(`\n▶ ${label}`);
    conn.exec(command, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream
        .on('close', (code) => {
          if (code !== 0) {
            reject(new Error(`${label} failed (exit ${code}): ${out}`));
          } else {
            resolve(out);
          }
        })
        .on('data', (d) => {
          out += d;
          process.stdout.write(d);
        })
        .stderr.on('data', (d) => {
          out += d;
          process.stderr.write(d);
        });
    });
  });
}

function uploadFile(sftp, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    sftp.fastPut(localPath, remotePath, (err) => (err ? reject(err) : resolve()));
  });
}

async function ensureRemoteDir(conn, remoteDir) {
  await execRemote(conn, `mkdir -p ${JSON.stringify(remoteDir)}`, `mkdir ${remoteDir}`);
}

async function uploadDirectory(conn, sftp, localDir, remoteDir) {
  await ensureRemoteDir(conn, remoteDir);
  await execRemote(conn, `rm -rf ${JSON.stringify(remoteDir)}/*`, `clean ${remoteDir}`);

  const walk = async (dir, remoteBase) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const localPath = path.join(dir, entry.name);
      const remotePath = `${remoteBase}/${entry.name}`.replace(/\\/g, '/');
      if (entry.isDirectory()) {
        await ensureRemoteDir(conn, remotePath);
        await walk(localPath, remotePath);
      } else {
        await uploadFile(sftp, localPath, remotePath);
      }
    }
  };
  await walk(localDir, remoteDir);
}

async function main() {
  console.log('=== Rebuild & upload phone portal frontends ===\n');

  for (const fe of FRONTENDS) {
    runLocal(`${NPM_BIN} run build`, fe.localDir, `${fe.name} frontend build`);
  }

  const conn = await connect();
  console.log('\n✅ Connected');
  const sftp = await getSftp(conn);

  for (const fe of FRONTENDS) {
    console.log(`\nUploading ${fe.name}...`);
    await uploadDirectory(conn, sftp, fe.buildDir, fe.remotePublicDir);
  }

  await execRemote(
    conn,
    [
      'curl -s -o /dev/null -w "bd root HTTP %{http_code}\\n" https://bd.luplive.com/',
      'ls -la /var/www/Lup/bd/backend/public/static/js | head -5',
    ].join(' ; '),
    'Smoke test'
  );

  conn.end();
  console.log('\n✅ Done. Hard-refresh https://bd.luplive.com (Ctrl+Shift+R)');
}

main().catch((e) => {
  console.error('\n❌', e.message);
  process.exit(1);
});
