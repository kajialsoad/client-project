/**
 * Deploy Admin + Agency + Host + BD + Reseller + CoinSeller
 * - builds frontends locally
 * - git pull on server
 * - uploads backends + public builds
 * - writes nginx for bd/reseller/coinseller
 * - reloads nginx + pm2
 */
const { Client } = require('ssh2');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('=== Deploy All Phone Portals + Admin ===\n');

const ROOT_DIR = path.resolve(__dirname, '..');
const REMOTE_ROOT = '/var/www/Lup';
const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';
const DEPLOY_BRANCH = execSync('git branch --show-current', {
  cwd: ROOT_DIR,
  encoding: 'utf8',
}).trim();
const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#',
};
const NPM_BIN = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const FRONTENDS = [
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

const BACKENDS = [
  {
    name: 'Admin',
    localDir: path.join(ROOT_DIR, 'admin', 'backend'),
    remoteDir: `${REMOTE_ROOT}/admin/backend`,
  },
  {
    name: 'Agency',
    localDir: path.join(ROOT_DIR, 'agency', 'backend'),
    remoteDir: `${REMOTE_ROOT}/agency/backend`,
  },
  {
    name: 'Host',
    localDir: path.join(ROOT_DIR, 'host', 'backend'),
    remoteDir: `${REMOTE_ROOT}/host/backend`,
  },
  {
    name: 'BD',
    localDir: path.join(ROOT_DIR, 'bd', 'backend'),
    remoteDir: `${REMOTE_ROOT}/bd/backend`,
  },
  {
    name: 'Reseller',
    localDir: path.join(ROOT_DIR, 'reseller', 'backend'),
    remoteDir: `${REMOTE_ROOT}/reseller/backend`,
  },
  {
    name: 'CoinSeller',
    localDir: path.join(ROOT_DIR, 'coinseller', 'backend'),
    remoteDir: `${REMOTE_ROOT}/coinseller/backend`,
  },
];

const BACKEND_EXCLUDED_DIRS = new Set([
  'node_modules',
  'public',
  '.git',
  '.idea',
  '.vscode',
  'coverage',
  'dist',
  'build',
]);

const BACKEND_ALLOWED_EXTENSIONS = new Set([
  '.js',
  '.json',
  '.cjs',
  '.mjs',
  '.pem',
  '.crt',
  '.key',
  '.txt',
]);

function runLocal(command, cwd, label) {
  console.log(`\n[LOCAL] ${label}`);
  execSync(command, {
    cwd,
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_OPTIONS: '--max-old-space-size=4096',
      GENERATE_SOURCEMAP: 'false',
    },
  });
}

function quoteRemote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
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

function execRemote(conn, command, label) {
  return new Promise((resolve, reject) => {
    if (label) console.log(`\n[REMOTE] ${label}`);
    conn.exec(command, (err, stream) => {
      if (err) return reject(err);
      let stdout = '';
      let stderr = '';
      stream
        .on('close', (code) => {
          if (code === 0) resolve({ stdout, stderr });
          else
            reject(
              new Error(`Remote command failed (${code}): ${stderr || stdout}`)
            );
        })
        .on('data', (data) => {
          const text = data.toString();
          stdout += text;
          process.stdout.write(text);
        });
      stream.stderr.on('data', (data) => {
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

function shouldUploadBackendFile(localPath) {
  const baseName = path.basename(localPath);
  const extension = path.extname(localPath).toLowerCase();
  if (baseName === '.env') return false;
  return (
    BACKEND_ALLOWED_EXTENSIONS.has(extension) ||
    baseName === 'package-lock.json' ||
    baseName === 'package.json'
  );
}

async function uploadDirectory(conn, sftp, localDir, remoteDir, options = {}) {
  const { clean = false, filter } = options;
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
    if (filter && !filter(localPath, entry)) continue;
    if (entry.isDirectory()) {
      await ensureRemoteDir(conn, remotePath);
      await uploadDirectory(conn, sftp, localPath, remotePath, { filter });
      continue;
    }
    await fastPut(sftp, localPath, remotePath);
  }
}

function backendFilter(localPath, entry) {
  if (entry.isDirectory()) return !BACKEND_EXCLUDED_DIRS.has(entry.name);
  return shouldUploadBackendFile(localPath);
}

function siteNginx(domain, rootPath, proxyPort) {
  return `server {
    listen 80;
    listen [::]:80;
    server_name ${domain};

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    return 301 https://${domain}$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${domain};

    ssl_certificate /etc/letsencrypt/live/admin.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root ${rootPath};
    index index.html;
    client_max_body_size 100M;

    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        try_files $uri /index.html;
    }
}
`;
}

async function syncRemoteRepository(conn) {
  console.log(`\n[REMOTE] Sync git to ${DEPLOY_BRANCH}`);
  const remoteBranchRef = `origin/${DEPLOY_BRANCH}`;
  await execRemote(
    conn,
    [
      `cd ${quoteRemote(REMOTE_ROOT)}`,
      'if [ -n "$(git status --porcelain)" ]; then git stash push -u -m deploy-auto-stash; fi',
      'git fetch origin',
      `git checkout ${quoteRemote(DEPLOY_BRANCH)} || git checkout -b ${quoteRemote(DEPLOY_BRANCH)} ${quoteRemote(remoteBranchRef)}`,
      `git pull origin ${quoteRemote(DEPLOY_BRANCH)}`,
    ].join(' && '),
    `Pull ${DEPLOY_BRANCH}`
  );
}

async function buildFrontends() {
  for (const frontend of FRONTENDS) {
    if (!fs.existsSync(path.join(frontend.localDir, 'package.json'))) {
      console.log(`Skip missing frontend: ${frontend.name}`);
      continue;
    }
    runLocal(`${NPM_BIN} run build`, frontend.localDir, `${frontend.name} build`);
  }
}

async function writeNginxSites(conn) {
  const sites = [
    {
      name: 'bd',
      domain: 'bd.luplive.com',
      root: `${REMOTE_ROOT}/bd/backend/public`,
      port: 5006,
    },
    {
      name: 'reseller',
      domain: 'reseller.luplive.com',
      root: `${REMOTE_ROOT}/reseller/backend/public`,
      port: 5007,
    },
    {
      name: 'coinseller',
      domain: 'coinseller.luplive.com',
      root: `${REMOTE_ROOT}/coinseller/backend/public`,
      port: 5008,
    },
  ];

  for (const site of sites) {
    const conf = siteNginx(site.domain, site.root, site.port);
    const remoteFile = `/tmp/nginx-${site.name}.conf`;
    // Write via heredoc on remote
    await execRemote(
      conn,
      `cat > ${remoteFile} << 'NGINX_EOF'\n${conf}\nNGINX_EOF\n` +
        `cp ${remoteFile} /etc/nginx/sites-available/${site.name} && ` +
        `ln -sf /etc/nginx/sites-available/${site.name} /etc/nginx/sites-enabled/${site.name}`,
      `Nginx site ${site.domain}`
    );
  }

  // Update admin default nginx from repo
  await execRemote(
    conn,
    [
      `cp ${quoteRemote(`${REMOTE_ROOT}/nginx-config.conf`)} /etc/nginx/sites-available/default`,
      'nginx -t',
      'systemctl reload nginx',
    ].join(' && '),
    'Reload nginx with admin API routes'
  );
}

async function restartPm2(conn) {
  await execRemote(
    conn,
    [
      `cd ${REMOTE_ROOT}/bd/backend && ${PM2_BIN} delete bd 2>/dev/null; ${PM2_BIN} start index.js --name bd`,
      `cd ${REMOTE_ROOT}/reseller/backend && ${PM2_BIN} delete reseller 2>/dev/null; ${PM2_BIN} start index.js --name reseller`,
      `cd ${REMOTE_ROOT}/coinseller/backend && ${PM2_BIN} delete coinseller 2>/dev/null; ${PM2_BIN} start index.js --name coinseller`,
      `${PM2_BIN} restart admin-backend`,
      `${PM2_BIN} restart agency`,
      `${PM2_BIN} restart host`,
      `${PM2_BIN} save`,
      `${PM2_BIN} list`,
    ].join(' ; '),
    'Restart PM2 services'
  );
}

async function main() {
  let conn;
  try {
    await buildFrontends();
    conn = await connect();
    console.log('\nConnected to server');
    await syncRemoteRepository(conn);
    const sftp = await getSftp(conn);

    for (const backend of BACKENDS) {
      if (!fs.existsSync(backend.localDir)) continue;
      console.log(`\nUploading ${backend.name} backend...`);
      await uploadDirectory(conn, sftp, backend.localDir, backend.remoteDir, {
        filter: backendFilter,
      });
      await execRemote(
        conn,
        `cd ${quoteRemote(backend.remoteDir)} && npm install --omit=dev`,
        `${backend.name} npm install`
      );
    }

    for (const frontend of FRONTENDS) {
      if (!fs.existsSync(frontend.buildDir)) continue;
      console.log(`\nUploading ${frontend.name} frontend build...`);
      await uploadDirectory(conn, sftp, frontend.buildDir, frontend.remotePublicDir, {
        clean: true,
      });
    }

    await writeNginxSites(conn);
    await restartPm2(conn);

    console.log('\n✅ DEPLOY COMPLETE');
    console.log('  Admin:      https://admin.luplive.com  (/phone-panel)');
    console.log('  Agency:     https://agency.luplive.com');
    console.log('  Host:       https://host.luplive.com');
    console.log('  BD:         https://bd.luplive.com');
    console.log('  Reseller:   https://reseller.luplive.com');
    console.log('  CoinSeller: https://coinseller.luplive.com');
  } catch (error) {
    console.error('\n❌ Deployment failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (conn) conn.end();
  }
}

main();
