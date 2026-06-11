const { Client } = require('ssh2');

const conn = new Client();
conn.on('ready', () => {
    console.log('Connected. Running Nginx sync and reload...');
    const commands = [
        'cd /var/www/Lup',
        'git fetch origin',
        'git checkout lupliveas-source-only',
        'git pull origin lupliveas-source-only',
        'cp /var/www/Lup/nginx-config.conf /etc/nginx/sites-available/default',
        'nginx -t',
        'systemctl reload nginx'
    ].join(' && ');

    conn.exec(commands, (err, stream) => {
        if (err) throw err;
        stream.on('close', (code) => {
            console.log(`Nginx reload completed with code: ${code}`);
            conn.end();
        }).on('data', data => process.stdout.write(data))
          .stderr.on('data', data => process.stderr.write(data));
    });
}).connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'Munna@301Vps'
});
