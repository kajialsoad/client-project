const { Client } = require('ssh2');
const conn = new Client();

const script = `
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./server/admin/admin.model');
const config = require('./config');

mongoose.connect(config.MongoDb_Connection_String).then(async () => {
  const admin = await Admin.findOne();
  if (admin) {
    const newPassword = 'LupLive@Admin2026!';
    admin.password = bcrypt.hashSync(newPassword, 10);
    await admin.save();
    console.log('SUCCESS|' + admin.email + '|' + newPassword);
  } else {
    console.log('NO_ADMIN');
  }
  process.exit(0);
}).catch(e => {
  console.error(e);
  process.exit(1);
});
`;

const cmds = `cd /var/www/Lup/admin/backend && cat << 'EOF' > reset_pass.js
${script}
EOF
node reset_pass.js && rm reset_pass.js`;

conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end()).on('data', d => console.log(d.toString())).stderr.on('data', d => console.error(d.toString()));
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});
