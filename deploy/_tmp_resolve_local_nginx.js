const { Client } = require('ssh2');
const conn = new Client();
const cmd = `echo "=== Resolve to local nginx ==="
curl -k --resolve admin.luplive.com:443:127.0.0.1 -s -D - "https://admin.luplive.com/relationship/summary?userId=69d67445526ee263d2ed79b9&key=BS67Rfb0Tf" | head -n 20
printf "\n---\n"
curl -k --resolve admin.luplive.com:443:127.0.0.1 -s -D - "https://admin.luplive.com/relationLevel?type=couple&key=BS67Rfb0Tf" | head -n 20
printf "\n---\n"
curl -k --resolve admin.luplive.com:443:127.0.0.1 -s -D - "https://admin.luplive.com/hashtag?value=test&key=BS67Rfb0Tf" | head -n 20`;
conn.on('ready', () => {
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end()).on('data', d => process.stdout.write(d.toString())).stderr.on('data', d => process.stderr.write(d.toString()));
  });
}).connect({ host:'72.61.242.35', port:22, username:'root', password:'LupAdmin@2024#Secure#' });
