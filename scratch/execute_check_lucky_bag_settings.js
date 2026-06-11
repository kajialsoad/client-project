const { Client } = require('ssh2');

const conn = new Client();

const commands = [
  'cd /var/www/Lup/admin/backend',
  'node -e "const mongoose = require(\'mongoose\'); const config = require(\'./config\'); const LuckyBagSetting = require(\'./server/luckyBagSetting/luckyBagSetting.model\'); mongoose.connect(config.MongoDb_Connection_String).then(async () => { const s = await LuckyBagSetting.findOne(); console.log(\'LUCKY_BAG_SETTING:\', s ? s.toObject() : \'null\'); mongoose.connection.close(); }).catch(e => { console.error(e); process.exit(1); })"'
].join(' && ');

conn
  .on('ready', () => {
    conn.exec(commands, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          conn.end();
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => process.stderr.write(data.toString()));
    });
  })
  .on('error', (err) => {
    console.error('Connection error:', err);
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'Munna@301Vps',
  });
