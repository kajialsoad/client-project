const { Client } = require('ssh2');
const conn = new Client();

const script = `cd /var/www/Lup/admin/backend && node -e '
const mongoose = require("mongoose");
const config = require("./config");
const uri = config.MongoDb_Connection_String;
(async () => {
  try {
    await mongoose.connect(uri);
    const Setting = require("./server/setting/setting.model");
    const s = await Setting.findOne().sort({ createdAt: -1 });
    const th = (s && s.roomLevelThresholds) || [];
    console.log("THRESHOLD COUNT:", th.length);
    th.forEach(t => console.log("level", t.level, "coins", t.coins, "icon:", t.levelIcon || "(none)", "frame:", t.frame || "(none)"));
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
