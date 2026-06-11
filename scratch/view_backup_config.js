const { Client } = require('ssh2');

const conn = new Client();
conn.on('ready', () => {
    conn.exec('cat /etc/nginx/sites-available/default.backup.fullroutes_20260525_101246', (err, stream) => {
        if (err) throw err;
        stream.on('close', () => conn.end())
              .on('data', data => process.stdout.write(data))
              .stderr.on('data', data => process.stderr.write(data));
    });
}).connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'Munna@301Vps'
});
