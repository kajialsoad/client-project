/**
 * Build + upload Agency/Host/BD/Reseller/CoinSeller with PhoneShell
 */
const { Client } = require('ssh2');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const REMOTE_ROOT = '/var/www/Lup';
const NPM_BIN = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#',
};

const FRONTENDS = [
  { name: 'Agency', localDir: path.join(ROOT_DIR, 'agency', 'frontend'), buildDir: path.join(ROOT_DIR, 'agency', 'frontend', 'build'), remotePublicDir: `${REMOTE_ROOT}/agency/backend/public` },
  { name: 'Host', localDir: path.join(ROOT_DIR, 'host', 'frontend'), buildDir: path.join(ROOT_DIR, 'host', 'frontend', 'build'), remotePublicDir: `${REMOTE_ROOT}/host/backend/public` },
  { name: 'BD', localDir: path.join(ROOT_DIR, 'bd', 'frontend'), buildDir: path.join(ROOT_DIR, 'bd', 'frontend', 'build'), remotePublicDir: `${REMOTE_ROOT}/bd/backend/public` },
  { name: 'Reseller', localDir: path.join(ROOT_DIR, 'reseller', 'frontend'), buildDir: path.join(ROOT_DIR, 'reseller', 'frontend', 'build'), remotePublicDir: `${REMOTE_ROOT}/reseller/backend/public` },
  { name: 'CoinSeller', localDir: path.join(ROOT_DIR, 'coinseller', 'frontend'), buildDir: path.join(ROOT_DIR, 'coinseller', 'frontend', 'build'), remotePublicDir: `${REMOTE_ROOT}/coinseller/backend/public` },
];

function runLocal(cmd, cwd, label) {
  console.log(`\n▶ ${label}`);
  execSync(cmd, { cwd, stdio: 'inherit', shell: true });
}

function connect() {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn.on('ready', () => resolve(conn)).on('error', reject).connect(SSH_CONFIG);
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
        .on('close', (code) => (code !== 0 ? reject(new Error(`${label} exit ${code}: ${out}`)) : resolve(out)))
        .on('data', (d) => { out += d; process.stdout.write(d); })
        .stderr.on('data', (d) => { out += d; process.stderr.write(d); });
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

async function uploadDirectory(conn, sftp, localDirPath, remoteDir) {
  await ensureRemoteDir(conn, remoteDir);
  await execRemote(conn, `rm -rf ${JSON.stringify(remoteDir)}/*`, `clean ${remoteDir}`);
  const walk = async (dir, remoteBase) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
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
  await walk(localDirPath, remoteDir);
}

async function main() {
  console.log('=== Deploy PhoneShell portals ===\n');
  for (const fe of FRONTENDS) {
    runLocal(`${NPM_BIN} run build`, fe.localDir, `${fe.name} build`);
  }
  const conn = await connect();
  const sftp = await getSftp(conn);
  for (const fe of FRONTENDS) {
    console.log(`\nUploading ${fe.name}...`);
    await uploadDirectory(conn, sftp, fe.buildDir, fe.remotePublicDir);
  }
  conn.end();
  console.log('\n✅ Done. Hard-refresh agency/bd/reseller/coinseller/host');
}

main().catch((e) => {
  console.error('\n❌', e.message);
  process.exit(1);
});
