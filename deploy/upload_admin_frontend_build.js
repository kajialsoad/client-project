const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

console.log('=== Uploading Fresh Admin Frontend Build to Server ===\n');

const LOCAL_BUILD_DIR = path.resolve(__dirname, '..', 'admin', 'frontend', 'build');
const REMOTE_PUBLIC_DIR = '/var/www/Lup/admin/backend/public';

function connect() {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn.on('ready', () => resolve(conn))
      .on('error', reject)
      .connect({
        host: '72.61.242.35',
        port: 22,
        username: 'root',
        password: 'LupAdmin@2024#Secure#'
      });
  });
}

function execRemote(conn, command) {
  return new Promise((resolve, reject) => {
    conn.exec(command, (err, stream) => {
      if (err) return reject(err);
      let stdout = '', stderr = '';
      stream.on('close', (code) => code === 0 ? resolve(stdout) : reject(new Error(stderr || stdout)));
      stream.on('data', data => stdout += data.toString());
      stream.stderr.on('data', data => stderr += data.toString());
    });
  });
}

function getSftp(conn) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => err ? reject(err) : resolve(sftp));
  });
}

function fastPut(sftp, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    sftp.fastPut(localPath, remotePath, (err) => err ? reject(err) : resolve());
  });
}

async function uploadDir(conn, sftp, localDir, remoteDir) {
  await execRemote(conn, `mkdir -p '${remoteDir}'`);
  const entries = fs.readdirSync(localDir, { withFileTypes: true });
  for (const entry of entries) {
    const lPath = path.join(localDir, entry.name);
    const rPath = path.posix.join(remoteDir, entry.name);
    if (entry.isDirectory()) {
      await uploadDir(conn, sftp, lPath, rPath);
    } else {
      await fastPut(sftp, lPath, rPath);
    }
  }
}

async function main() {
  let conn;
  try {
    conn = await connect();
    console.log('Connected to server via SSH.\n');
    const sftp = await getSftp(conn);

    console.log(`Uploading ${LOCAL_BUILD_DIR} -> ${REMOTE_PUBLIC_DIR}...`);
    // Clean old public dir first
    await execRemote(conn, `rm -rf ${REMOTE_PUBLIC_DIR}/*`);
    await uploadDir(conn, sftp, LOCAL_BUILD_DIR, REMOTE_PUBLIC_DIR);

    console.log('\n✅ Admin Frontend Build Uploaded Successfully!');
  } catch (err) {
    console.error('❌ Upload failed:', err);
  } finally {
    if (conn) conn.end();
  }
}

main();
