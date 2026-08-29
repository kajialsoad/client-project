const { Client } = require('ssh2');

const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
};

const serverCode = `
const mongoose = require('./node_modules/mongoose');
const bcrypt = require('./node_modules/bcryptjs');

async function setPassword() {
  await mongoose.connect('mongodb://admin:dbadmin123@127.0.0.1:27017/luplive?authSource=admin');
  const db = mongoose.connection.db;

  const hash = await bcrypt.hash('123456', 10);
  
  await db.collection('users').updateOne(
    { uniqueId: 4443 },
    {
      $set: {
        portalPassword: hash,
        portalPasswordChangedAt: new Date(),
        hostLoginString: '123456',
        countryManagerLoginString: '123456'
      }
    }
  );

  const user = await db.collection('users').findOne({ uniqueId: 4443 });
  const isMatch = await bcrypt.compare('123456', user.portalPassword);
  console.log('Password verified for 4443:', isMatch);

  process.exit(0);
}

setPassword().catch(e => { console.error(e); process.exit(1); });
`;

async function run() {
  const conn = new Client();
  conn.on('ready', () => {
    const base64Code = Buffer.from(serverCode).toString('base64');
    const command = `echo "${base64Code}" | base64 -d > /var/www/Lup/admin/backend/verify_pass_4443.js && cd /var/www/Lup/admin/backend && node verify_pass_4443.js && rm -f verify_pass_4443.js`;

    conn.exec(command, (err, stream) => {
      if (err) throw err;
      stream.on('data', d => process.stdout.write(d.toString()));
      stream.stderr.on('data', d => process.stderr.write(d.toString()));
      stream.on('close', () => {
        conn.end();
      });
    });
  });
  conn.connect(SSH_CONFIG);
}

run();
