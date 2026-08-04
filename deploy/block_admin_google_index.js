const { Client } = require('ssh2');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const NPM = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const SSH = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#',
};
const PM2 = '/root/.nvm/versions/node/v18.20.2/bin/pm2';

function run(cmd, cwd) {
  console.log('[LOCAL]', cmd);
  execSync(cmd, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, GENERATE_SOURCEMAP: 'false', NODE_OPTIONS: '--max-old-space-size=4096' },
  });
}

function connect() {
  return new Promise((resolve, reject) => {
    const c = new Client();
    c.on('ready', () => resolve(c)).on('error', reject).connect(SSH);
  });
}

function execRemote(conn, command, label) {
  return new Promise((resolve, reject) => {
    if (label) console.log('\n[REMOTE]', label);
    conn.exec(command, (err, stream) => {
      if (err) return reject(err);
      let out = '', errOut = '';
      stream.on('close', (code) => {
        if (code === 0) resolve(out);
        else reject(new Error(errOut || out || `exit ${code}`));
      });
      stream.on('data', (d) => {
        out += d;
        process.stdout.write(d);
      });
      stream.stderr.on('data', (d) => {
        errOut += d;
        process.stderr.write(d);
      });
    });
  });
}

function sftp(conn) {
  return new Promise((resolve, reject) => {
    conn.sftp((e, s) => (e ? reject(e) : resolve(s)));
  });
}

function put(sftpClient, local, remote) {
  return new Promise((resolve, reject) => {
    sftpClient.fastPut(local, remote, (e) => (e ? reject(e) : resolve()));
  });
}

async function uploadDir(conn, sftpClient, localDir, remoteDir) {
  await execRemote(conn, `mkdir -p '${remoteDir}'`);
  for (const name of fs.readdirSync(localDir)) {
    const lp = path.join(localDir, name);
    const rp = remoteDir + '/' + name;
    const st = fs.statSync(lp);
    if (st.isDirectory()) {
      await uploadDir(conn, sftpClient, lp, rp);
    } else {
      await put(sftpClient, lp, rp);
    }
  }
}

function portalNginx(domain, root, certName) {
  return `server {
    listen 80;
    listen [::]:80;
    server_name ${domain};
    location /.well-known/acme-challenge/ { root /var/www/html; }
    location / { return 301 https://$host$request_uri; }
}
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${domain};
    ssl_certificate /etc/letsencrypt/live/${certName}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${certName}/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    root ${root};
    index index.html;
    client_max_body_size 100M;
    add_header X-Robots-Tag "noindex, nofollow, noarchive, nosnippet" always;
    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }
    location = /robots.txt { try_files $uri =404; }
    location / { try_files $uri /index.html; }
}
`;
}

async function main() {
  const skipBuild = process.argv.includes('--skip-build');
  if (!skipBuild) {
    run(`${NPM} run build`, path.join(ROOT, 'admin', 'frontend'));
  } else {
    console.log('Skipping local build (--skip-build)');
  }

  const conn = await connect();
  console.log('Connected');
  const sf = await sftp(conn);

  // Upload admin build
  await execRemote(conn, `rm -rf /var/www/Lup/admin/backend/public/*`, 'Clean admin public');
  await uploadDir(
    conn,
    sf,
    path.join(ROOT, 'admin', 'frontend', 'build'),
    '/var/www/Lup/admin/backend/public'
  );

  // Upload robots for portals (from frontend public)
  const robotsUploads = [
    ['agency/frontend/public/robots.txt', '/var/www/Lup/agency/backend/public/robots.txt'],
    ['host/frontend/public/robots.txt', '/var/www/Lup/host/backend/public/robots.txt'],
    ['bd/frontend/public/robots.txt', '/var/www/Lup/bd/backend/public/robots.txt'],
    ['reseller/frontend/public/robots.txt', '/var/www/Lup/reseller/backend/public/robots.txt'],
    ['coinseller/frontend/public/robots.txt', '/var/www/Lup/coinseller/backend/public/robots.txt'],
  ];
  for (const [rel, remote] of robotsUploads) {
    const local = path.join(ROOT, rel);
    if (fs.existsSync(local)) await put(sf, local, remote);
  }

  // nginx admin config from repo
  await put(sf, path.join(ROOT, 'nginx-config.conf'), '/var/www/Lup/nginx-config.conf');
  await execRemote(
    conn,
    `cp /var/www/Lup/nginx-config.conf /etc/nginx/sites-available/default`,
    'Copy admin nginx'
  );

  // Update portal nginx with X-Robots-Tag
  const portals = [
    ['bd', 'bd.luplive.com', '/var/www/Lup/bd/backend/public', 'bd.luplive.com'],
    ['reseller', 'reseller.luplive.com', '/var/www/Lup/reseller/backend/public', 'reseller.luplive.com'],
    ['coinseller', 'coinseller.luplive.com', '/var/www/Lup/coinseller/backend/public', 'coinseller.luplive.com'],
    ['agency', 'agency.luplive.com', '/var/www/Lup/agency/backend/public', 'agency.luplive.com'],
    ['host', 'host.luplive.com', '/var/www/Lup/host/backend/public', 'host.luplive.com'],
  ];

  for (const [name, domain, root, cert] of portals) {
    const conf = portalNginx(domain, root, cert);
    const tmp = `/tmp/nginx-${name}-noindex.conf`;
    await execRemote(
      conn,
      `cat > ${tmp} << 'EOF'\n${conf}\nEOF\ncp ${tmp} /etc/nginx/sites-available/${name} && ln -sf /etc/nginx/sites-available/${name} /etc/nginx/sites-enabled/${name}`,
      `Nginx noindex ${domain}`
    );
  }

  await execRemote(conn, 'nginx -t && systemctl reload nginx', 'Reload nginx');
  await execRemote(conn, `${PM2} restart admin-backend`, 'Restart admin');

  console.log('\n✅ Admin noindex deployed');
  conn.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
