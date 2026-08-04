const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
const fileContent = fs.readFileSync('admin/backend/checkAccess.js', 'utf8');

const script = `
cat << 'EOF' > /var/www/Lup/admin/backend/checkAccess.js
${fileContent.replace(/\$/g, '\\$')}
EOF
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin-backend
`;

conn.on('ready', () => {
  conn.exec(script, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end()).on('data', d => console.log(d.toString())).stderr.on('data', d => console.error(d.toString()));
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});
