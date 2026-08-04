const { Client } = require('ssh2');
const conn = new Client();

const script = `cd /var/www/Lup/admin/backend && node -e '
const mongoose = require("mongoose");
const config = require("./config");
(async () => {
  try {
    await mongoose.connect(config.MongoDb_Connection_String);
    const LiveUser = require("./server/liveUser/liveUser.model");
    const u = await LiveUser.findOne({ uniqueId: 10493481 }).lean();
    if (!u) { console.log("room not found"); process.exit(0); }
    console.log("name:", u.name);
    console.log("audio:", u.audio);
    console.log("roomLevel:", u.roomLevel);
    console.log("roomTotalCoins:", u.roomTotalCoins);
    process.exit(0);
  } catch (e) { console.error("ERR", e.message); process.exit(1); }
})();
'`;

conn.on('ready', () => {
  console.log('✅ Connected');
  conn.exec(script, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
      .on('data', d => process.stdout.write(d.toString()))
      .stderr.on('data', d => process.stderr.write(d.toString()));
  });
}).connect({ host: '72.61.242.35', port: 22, username: 'root', password: 'LupAdmin@2024#Secure#' });
