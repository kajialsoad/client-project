const { Client } = require('ssh2');
const conn = new Client();

const cmd = [
  'echo "--- attachRoomFrames icon line ---"',
  'grep -n "roomLevelIcon: levelIcon" /var/www/Lup/admin/backend/server/liveUser/liveUser.controller.js',
  'echo "--- resolveRoomLevelIcon fn ---"',
  'grep -n "const resolveRoomLevelIcon" /var/www/Lup/admin/backend/server/liveUser/liveUser.controller.js',
  'echo "--- which process serves 5000 ---"',
  'ss -ltnp | grep :5000'
].join('\n');

conn.on('ready', () => {
  console.log('✅ Connected');
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
      .on('data', d => process.stdout.write(d.toString()))
      .stderr.on('data', d => process.stderr.write(d.toString()));
  });
}).connect({ host: '72.61.242.35', port: 22, username: 'root', password: 'LupAdmin@2024#Secure#' });
