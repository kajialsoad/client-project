const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== Directories in /var/www ==="
ls -la /var/www
echo ""

echo "=== Active Listening TCP Ports ==="
ss -tulnp || netstat -tulnp
echo ""

echo "=== Running Node Processes (Full Paths) ==="
ps -ef | grep node | grep -v grep
echo ""

echo "=== PM2 Status ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 status
echo ""

echo "=== Check git repo commit hash in other possible directories ==="
for dir in /var/www/*; do
  if [ -d "$dir/.git" ]; then
    echo "Git repo in $dir:"
    (cd "$dir" && git log -n 1 --oneline)
  fi
done
`;

conn
  .on('ready', () => {
    console.log('Connected to server. Running system inspection...\n');
    conn.exec(script, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          console.log('\n=== Inspection Completed ===');
          conn.end();
          process.exitCode = code || 0;
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => process.stderr.write(data.toString()));
    });
  })
  .on('error', (err) => {
    console.error('Connection error:', err);
    process.exitCode = 1;
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#',
  });
