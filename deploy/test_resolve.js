const { Client } = require('ssh2');
const conn = new Client();

// Verify deployed code + simulate resolveRoomLevelIcon using getRoomThresholds path
const script = `cd /var/www/Lup/admin/backend && node -e '
const mongoose = require("mongoose");
const config = require("./config");
(async () => {
  await mongoose.connect(config.MongoDb_Connection_String);
  const Setting = require("./server/setting/setting.model");
  // Same projection the cluster-safe cache uses
  const s = await Setting.findOne({}, { roomLevelThresholds: 1 }).lean();
  const th = (s && s.roomLevelThresholds) || [];
  console.log("threshold count:", th.length);
  th.forEach(t => console.log("L"+t.level, "frame:", t.frame?"YES":"NO", "levelIcon:", t.levelIcon?"YES":"NO"));
  process.exit(0);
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
