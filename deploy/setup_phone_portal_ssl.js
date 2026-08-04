const { Client } = require('ssh2');

const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#',
};

const DOMAINS = [
  {
    name: 'bd',
    domain: 'bd.luplive.com',
    root: '/var/www/Lup/bd/backend/public',
  },
  {
    name: 'reseller',
    domain: 'reseller.luplive.com',
    root: '/var/www/Lup/reseller/backend/public',
  },
  {
    name: 'coinseller',
    domain: 'coinseller.luplive.com',
    root: '/var/www/Lup/coinseller/backend/public',
  },
];

function siteConf(domain, root) {
  return `server {
    listen 80;
    listen [::]:80;
    server_name ${domain};

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${domain};

    ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root ${root};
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

const commands = `
set -e
echo "=== Ensure certbot ==="
apt-get install -y certbot python3-certbot-nginx >/dev/null

echo "=== Write HTTP-first nginx (for ACME) then issue certs ==="
${DOMAINS.map(
  (d) => `
# Temporary HTTP-only for ${d.domain}
cat > /etc/nginx/sites-available/${d.name} << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name ${d.domain};

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        return 200 'ok';
        add_header Content-Type text/plain;
    }
}
EOF
ln -sf /etc/nginx/sites-available/${d.name} /etc/nginx/sites-enabled/${d.name}
`
).join('\n')}

nginx -t && systemctl reload nginx

${DOMAINS.map(
  (d) => `
echo "=== Certbot ${d.domain} ==="
certbot certonly --webroot -w /var/www/html -d ${d.domain} --non-interactive --agree-tos --email admin@luplive.com --expand || \\
certbot certonly --nginx -d ${d.domain} --non-interactive --agree-tos --email admin@luplive.com || true
`
).join('\n')}

echo "=== Write final HTTPS nginx configs ==="
${DOMAINS.map((d) => {
  const conf = siteConf(d.domain, d.root);
  return `
cat > /etc/nginx/sites-available/${d.name} << 'NGINX_EOF'
${conf}
NGINX_EOF
ln -sf /etc/nginx/sites-available/${d.name} /etc/nginx/sites-enabled/${d.name}
`;
}).join('\n')}

nginx -t && systemctl reload nginx
echo "=== Certificates ==="
certbot certificates | grep -E "Certificate Name|Domains|Expiry|bd\\.|reseller\\.|coinseller\\." || certbot certificates
echo "=== DONE ==="
`;

const conn = new Client();
conn
  .on('ready', () => {
    console.log('Connected. Issuing SSL for bd / reseller / coinseller...\n');
    conn.exec(commands, (err, stream) => {
      if (err) throw err;
      stream
        .on('close', (code) => {
          console.log('\nExit code:', code);
          conn.end();
          process.exit(code === 0 ? 0 : 1);
        })
        .on('data', (data) => process.stdout.write(data.toString()));
      stream.stderr.on('data', (data) => process.stderr.write(data.toString()));
    });
  })
  .on('error', (err) => {
    console.error(err);
    process.exit(1);
  })
  .connect(SSH_CONFIG);
