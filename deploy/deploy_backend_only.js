const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

console.log('=== Backend Deployment Script ===\n');

const ROOT_DIR = path.resolve(__dirname, '..');
const LOCAL_BACKEND_DIR = path.join(ROOT_DIR, 'admin', 'backend');
const REMOTE_BACKEND_DIR = '/var/www/Lup/admin/backend';
const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';
const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
};

const EXCLUDED_DIRS = new Set([
  'node_modules',
  'public',
  '.git',
  '.idea',
  '.vscode',
  'coverage',
  'dist',
  'build',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.js',
  '.json',
  '.cjs',
  '.mjs',
  '.pem',
  '.crt',
  '.key',
  '.txt',
]);

function quoteRemote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
}

function connect() {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn.on('ready', () => resolve(conn))
      .on('error', reject)
      .connect(SSH_CONFIG);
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

      let stdout = '';
      let stderr = '';

      stream.on('close', (code) => {
        if (code === 0) {
          resolve({ stdout, stderr });
        } else {
          reject(new Error(`Remote command failed (${code}): ${stderr || stdout}`));
        }
      }).on('data', (data) => {
        const text = data.toString();
        stdout += text;
        process.stdout.write(text);
      }).stderr.on('data', (data) => {
        const text = data.toString();
        stderr += text;
        process.stderr.write(text);
      });
    });
  });
}

function getSftp(conn) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(sftp);
    });
  });
}

function fastPut(sftp, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    sftp.fastPut(localPath, remotePath, (err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });
}

async function ensureRemoteDir(conn, remoteDir) {
  await execRemote(conn, `mkdir -p ${quoteRemote(remoteDir)}`);
}

function shouldUpload(localPath) {
  const baseName = path.basename(localPath);
  const extension = path.extname(localPath).toLowerCase();

  if (baseName === '.env') {
    return false;
  }

  return ALLOWED_EXTENSIONS.has(extension) || baseName === 'package.json' || baseName === 'package-lock.json';
}

function uploadFilter(localPath, entry) {
  if (entry.isDirectory()) {
    return !EXCLUDED_DIRS.has(entry.name);
  }

  return shouldUpload(localPath);
}

async function uploadDirectory(conn, sftp, localDir, remoteDir) {
  await ensureRemoteDir(conn, remoteDir);

  const entries = fs.readdirSync(localDir, { withFileTypes: true });
  for (const entry of entries) {
    const localPath = path.join(localDir, entry.name);
    const remotePath = path.posix.join(remoteDir, entry.name);

    if (!uploadFilter(localPath, entry)) {
      continue;
    }

    if (entry.isDirectory()) {
      await uploadDirectory(conn, sftp, localPath, remotePath);
      continue;
    }

    await fastPut(sftp, localPath, remotePath);
  }
}

async function main() {
  let conn;

  try {
    conn = await connect();
    console.log('✅ Connected to server\n');

    const sftp = await getSftp(conn);

    console.log('[UPLOAD] Syncing latest local admin backend...');
    await uploadDirectory(conn, sftp, LOCAL_BACKEND_DIR, REMOTE_BACKEND_DIR);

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
    console.log('✅ Success!');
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
