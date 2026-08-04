const { Client } = require('ssh2');

const conn = new Client();

const script = `
echo "=== Nginx Config files in sites-enabled ==="
ls -l /etc/nginx/sites-enabled/

echo ""
echo "=== Contents of sites-enabled configs ==="
for file in /etc/nginx/sites-enabled/*; do
  if [ -f "$file" ]; then
    echo "--- File: $file ---"
    cat "$file"
  fi
done
`;

conn
  .on('ready', () => {
    console.log('Connected to server. Inspecting Nginx configuration...\n');
    conn.exec(script, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          console.log('\n=== Nginx Inspection Completed ===');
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
