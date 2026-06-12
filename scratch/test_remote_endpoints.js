const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== Test /level?start=1&limit=10 ==="
curl -i http://127.0.0.1:5000/level?start=1&limit=10

echo ""
echo "=== Test /relationLevel?type=couple ==="
curl -i http://127.0.0.1:5000/relationLevel?type=couple

echo ""
echo "=== Test static storage /storage/177962940995764460b4235cdb7e0dc4add1213d74006_ange_bb.svga ==="
curl -I http://127.0.0.1:5000/storage/177962940995764460b4235cdb7e0dc4add1213d74006_ange_bb.svga
`;

conn
  .on('ready', () => {
    conn.exec(script, (err, stream) => {
      if (err) throw err;
      stream
        .on('close', () => conn.end())
        .on('data', (data) => process.stdout.write(data))
        .stderr.on('data', (data) => process.stderr.write(data));
    });
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'Munna@301Vps',
  });
