const { Client } = require('ssh2');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('=== Deploy All Services (Admin + Agency + Host + BD + Reseller + CoinSeller) ===\n');

const ROOT_DIR = path.resolve(__dirname, '..');
const REMOTE_ROOT = '/var/www/Lup';
const PM2_BIN = '/root/.nvm/versions/node/v18.20.2/bin/pm2';
const DEPLOY_BRANCH = execSync('git branch --show-current', { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
const SSH_CONFIG = {
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#'
};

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

const NPM_BIN = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const BACKENDS = [
    {
        name: 'Admin',
        localDir: path.join(ROOT_DIR, 'admin', 'backend'),
        remoteDir: `${REMOTE_ROOT}/admin/backend`,
        remoteInstallDir: `${REMOTE_ROOT}/admin/backend`,
    },
    {
        name: 'Agency',
        localDir: path.join(ROOT_DIR, 'agency', 'backend'),
        remoteDir: `${REMOTE_ROOT}/agency/backend`,
        remoteInstallDir: `${REMOTE_ROOT}/agency/backend`,
    },
    {
        name: 'Host',
        localDir: path.join(ROOT_DIR, 'host', 'backend'),
        remoteDir: `${REMOTE_ROOT}/host/backend`,
        remoteInstallDir: `${REMOTE_ROOT}/host/backend`,
    },
    {
        name: 'BD',
        localDir: path.join(ROOT_DIR, 'bd', 'backend'),
        remoteDir: `${REMOTE_ROOT}/bd/backend`,
        remoteInstallDir: `${REMOTE_ROOT}/bd/backend`,
    },
    {
        name: 'Reseller',
        localDir: path.join(ROOT_DIR, 'reseller', 'backend'),
        remoteDir: `${REMOTE_ROOT}/reseller/backend`,
        remoteInstallDir: `${REMOTE_ROOT}/reseller/backend`,
    },
    {
        name: 'CoinSeller',
        localDir: path.join(ROOT_DIR, 'coinseller', 'backend'),
        remoteDir: `${REMOTE_ROOT}/coinseller/backend`,
        remoteInstallDir: `${REMOTE_ROOT}/coinseller/backend`,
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
            // Keep heap modest — 8GB fails on low pagefile Windows hosts.
            NODE_OPTIONS: '--max-old-space-size=3072',
            GENERATE_SOURCEMAP: 'false'
        }
    });
}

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

function shouldUploadBackendFile(localPath) {
    const baseName = path.basename(localPath);
    const extension = path.extname(localPath).toLowerCase();

    if (baseName === '.env') {
        return false;
    }

    return BACKEND_ALLOWED_EXTENSIONS.has(extension) || baseName === 'package-lock.json' || baseName === 'package.json';
}

async function uploadDirectory(conn, sftp, localDir, remoteDir, options = {}) {
    const { clean = false, filter } = options;

    await ensureRemoteDir(conn, remoteDir);
    if (clean) {
        await execRemote(conn, `find ${quoteRemote(remoteDir)} -mindepth 1 -maxdepth 1 -exec rm -rf {} +`, `Cleaning ${remoteDir}`);
    }

    const entries = fs.readdirSync(localDir, { withFileTypes: true });

    for (const entry of entries) {
        const localPath = path.join(localDir, entry.name);
        const remotePath = path.posix.join(remoteDir, entry.name);

        if (filter && !filter(localPath, entry)) {
            continue;
        }

        if (entry.isDirectory()) {
            await ensureRemoteDir(conn, remotePath);
            await uploadDirectory(conn, sftp, localPath, remotePath, { filter });
            continue;
        }

        await fastPut(sftp, localPath, remotePath);
    }
}

function backendFilter(localPath, entry) {
    if (entry.isDirectory()) {
        return !BACKEND_EXCLUDED_DIRS.has(entry.name);
    }

    return shouldUploadBackendFile(localPath);
}

async function syncRemoteRepository(conn) {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`  STEP 2: REMOTE GIT PULL (${DEPLOY_BRANCH})`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    const remoteBranchRef = `origin/${DEPLOY_BRANCH}`;
    const autoStashCommand =
        `if [ -n "$(git status --porcelain)" ]; then ` +
        `git stash push -u -m ${quoteRemote(`deploy-auto-stash-${Date.now()}`)}; ` +
        'fi';
    const normalizeRemoteOriginCommand =
        'CURRENT_REMOTE_URL=$(git remote get-url origin); ' +
        'if printf "%s" "$CURRENT_REMOTE_URL" | grep -Eq \'^https://([^@/]+@)?github.com/\'; then ' +
        'FIXED_REMOTE_URL=$(printf "%s" "$CURRENT_REMOTE_URL" | sed -E \'s#^https://([^@/]+@)?github.com/(.+)$#git@github-lup:\\2#\'); ' +
        'git remote set-url origin "$FIXED_REMOTE_URL"; ' +
        'elif printf "%s" "$CURRENT_REMOTE_URL" | grep -Eq \'^git@github.com:\'; then ' +
        'FIXED_REMOTE_URL=$(printf "%s" "$CURRENT_REMOTE_URL" | sed -E \'s#^git@github.com:(.+)$#git@github-lup:\\1#\'); ' +
        'git remote set-url origin "$FIXED_REMOTE_URL"; ' +
        'fi';

    await execRemote(
        conn,
        [
            `cd ${quoteRemote(REMOTE_ROOT)}`,
            normalizeRemoteOriginCommand,
            autoStashCommand,
            'git fetch origin',
            `git checkout ${quoteRemote(DEPLOY_BRANCH)} || git checkout -b ${quoteRemote(DEPLOY_BRANCH)} ${quoteRemote(remoteBranchRef)}`,
            `git pull origin ${quoteRemote(DEPLOY_BRANCH)}`,
        ].join(' && '),
        `Syncing remote repository to ${DEPLOY_BRANCH}`
    );
}

async function buildFrontends() {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 1: BUILD LATEST LOCAL FRONTENDS (SKIPPING NPM INSTALL)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    if (process.env.SKIP_FRONTEND_BUILD === '1') {
        console.log('SKIP_FRONTEND_BUILD=1 — using existing local build folders.');
        return;
    }

    for (const frontend of FRONTENDS) {
        if (!fs.existsSync(path.join(frontend.localDir, 'package.json'))) {
            console.log(`Skip missing frontend: ${frontend.name}`);
            continue;
        }
        // runLocal(`${NPM_BIN} install --legacy-peer-deps`, frontend.localDir, `${frontend.name} frontend dependencies`);
        runLocal(`${NPM_BIN} run build`, frontend.localDir, `${frontend.name} frontend build`);
    }
}

async function syncBackends(conn, sftp) {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 3: UPLOAD LATEST LOCAL BACKEND CODE');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    if (process.env.SKIP_BACKEND_UPLOAD === '1') {
        console.log('SKIP_BACKEND_UPLOAD=1 — relying on remote git pull (skipping SFTP file transfer).');
        return;
    }

    for (const backend of BACKENDS) {
        if (!fs.existsSync(backend.localDir)) {
            console.log(`Skip missing backend: ${backend.name}`);
            continue;
        }
        console.log(`\nUploading ${backend.name} backend source...`);
        await uploadDirectory(conn, sftp, backend.localDir, backend.remoteDir, { filter: backendFilter });
        await execRemote(
            conn,
            `cd ${quoteRemote(backend.remoteInstallDir)} && npm install --omit=dev`,
            `${backend.name} backend npm install`
        );
    }
}

async function syncFrontends(conn, sftp) {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 4: UPLOAD LATEST LOCAL FRONTEND BUILDS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    for (const frontend of FRONTENDS) {
        if (!fs.existsSync(frontend.buildDir)) {
            console.log(`Skip missing build: ${frontend.name}`);
            continue;
        }
        console.log(`\nUploading ${frontend.name} frontend build...`);
        await uploadDirectory(conn, sftp, frontend.buildDir, frontend.remotePublicDir, { clean: true });
    }
}

function siteNginx(domain, rootPath) {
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

    ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;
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

async function writePhonePortalNginx(conn) {
    const sites = [
        { name: 'bd', domain: 'bd.luplive.com', root: `${REMOTE_ROOT}/bd/backend/public` },
        { name: 'reseller', domain: 'reseller.luplive.com', root: `${REMOTE_ROOT}/reseller/backend/public` },
        { name: 'coinseller', domain: 'coinseller.luplive.com', root: `${REMOTE_ROOT}/coinseller/backend/public` },
    ];

    for (const site of sites) {
        const conf = siteNginx(site.domain, site.root);
        const remoteFile = `/tmp/nginx-${site.name}.conf`;
        await execRemote(
            conn,
            `cat > ${remoteFile} << 'NGINX_EOF'\n${conf}\nNGINX_EOF\n` +
                `cp ${remoteFile} /etc/nginx/sites-available/${site.name} && ` +
                `ln -sf /etc/nginx/sites-available/${site.name} /etc/nginx/sites-enabled/${site.name}`,
            `Nginx site ${site.domain}`
        );
    }
}

async function restartServices(conn) {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  STEP 5: RESTART ALL BACKENDS & RELOAD NGINX');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    await writePhonePortalNginx(conn);

    await execRemote(
        conn,
        [
            'cp /var/www/Lup/nginx-config.conf /etc/nginx/sites-available/default',
            'nginx -t && systemctl reload nginx',
            `cd ${REMOTE_ROOT}/bd/backend && ${PM2_BIN} delete bd 2>/dev/null; ${PM2_BIN} start index.js --name bd`,
            `cd ${REMOTE_ROOT}/reseller/backend && ${PM2_BIN} delete reseller 2>/dev/null; ${PM2_BIN} start index.js --name reseller`,
            `cd ${REMOTE_ROOT}/coinseller/backend && ${PM2_BIN} delete coinseller 2>/dev/null; ${PM2_BIN} start index.js --name coinseller`,
            `${PM2_BIN} restart admin-backend`,
            `${PM2_BIN} restart agency`,
            `${PM2_BIN} restart host`,
            `${PM2_BIN} save`,
            'sleep 5',
            `${PM2_BIN} list | grep -E "admin-backend|agency|host|bd|reseller|coinseller"`,
        ].join(' ; '),
        'Restarting PM2 services and Nginx'
    );
}

async function main() {
    let conn;
    try {
        await buildFrontends();

        conn = await connect();
        console.log('\n✅ Connected to server');

        await syncRemoteRepository(conn);

        const sftp = await getSftp(conn);
        await syncBackends(conn, sftp);
        await syncFrontends(conn, sftp);
        await restartServices(conn);

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('  ✅ DEPLOYMENT COMPLETE!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\nServices deployed from latest local code:');
        console.log('  ✓ Admin      - https://admin.luplive.com (/phone-panel)');
        console.log('  ✓ Agency     - https://agency.luplive.com');
        console.log('  ✓ Host       - https://host.luplive.com');
        console.log('  ✓ BD         - https://bd.luplive.com');
        console.log('  ✓ Reseller   - https://reseller.luplive.com');
        console.log('  ✓ CoinSeller - https://coinseller.luplive.com');
    } catch (error) {
        console.error('\n❌ Deployment failed:', error.message);
        process.exitCode = 1;
    } finally {
        if (conn) {
            conn.end();
        }
    }
}

main();
