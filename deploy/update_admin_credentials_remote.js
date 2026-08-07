const { Client } = require('ssh2');
const conn = new Client();

const script = `
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const config = require('./config');

mongoose.connect(config.MongoDb_Connection_String || "mongodb://localhost:27017/luplive").then(async () => {
  const db = mongoose.connection.db;

  console.log("=== Checking admins collection ===");
  const adminsCollection = db.collection('admins');
  let admins = await adminsCollection.find({}).toArray();
  console.log('Current admins:', admins);

  const newEmail = 'RKRAZONDIA@gmail.com';
  const newPasswordRaw = 'RKRAZONDIA';
  const hashedPassword = bcrypt.hashSync(newPasswordRaw, 10);

  if (admins.length > 0) {
    // Update existing master admin or all admins
    for (let admin of admins) {
      await adminsCollection.updateOne(
        { _id: admin._id },
        {
          $set: {
            email: newEmail,
            password: hashedPassword,
            passwordChangedAt: new Date()
          }
        }
      );
      console.log('Updated admin ID:', admin._id, 'Email set to:', newEmail);
    }
  } else {
    // Create new admin
    const newAdmin = {
      name: 'Master Admin',
      email: newEmail,
      password: hashedPassword,
      passwordChangedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await adminsCollection.insertOne(newAdmin);
    console.log('Created new master admin:', newEmail);
  }

  // Verify update
  const updatedAdmins = await adminsCollection.find({}).toArray();
  console.log('Updated Admins List:');
  updatedAdmins.forEach(a => {
    console.log('ID:', a._id, 'Email:', a.email, 'Name:', a.name);
  });

  console.log('SUCCESS');
  process.exit(0);
}).catch(e => {
  console.error('ERROR:', e);
  process.exit(1);
});
`;

const cmds = `cd /var/www/Lup/admin/backend && cat << 'EOF' > update_pass.js
${script}
EOF
node update_pass.js && rm update_pass.js`;

conn.on('ready', () => {
  console.log('Connected to SSH server 72.61.242.35...');
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      console.log('SSH Stream closed');
      conn.end();
    }).on('data', d => console.log(d.toString())).stderr.on('data', d => console.error(d.toString()));
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});
