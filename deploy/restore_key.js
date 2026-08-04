const { Client } = require('ssh2');
const conn = new Client();

const script = `
sed -i "s/SECRET_KEY=.*/SECRET_KEY=BS67Rfb0Tf/" /var/www/Lup/admin/backend/.env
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
