const { Client } = require('ssh2');
const conn = new Client();

const script = `
const mongoose = require('mongoose');
const Admin = require('./server/admin/admin.model');
const config = require('./config');

mongoose.connect(config.MongoDb_Connection_String).then(async () => {
  await Admin.updateMany({}, { $set: { passwordChangedAt: new Date() } });
  console.log('Admin passwordChangedAt updated');
  process.exit(0);
}).catch(e => {
  console.error(e);
  process.exit(1);
});
`;

const cmds = `cd /var/www/Lup/admin/backend && cat << 'EOF' > fix_date.js
${script}
EOF
node fix_date.js && rm fix_date.js`;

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
