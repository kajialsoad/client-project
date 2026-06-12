const fs = require('fs');
const { Client } = require('ssh2');

const scriptContent = fs.readFileSync('scratch/test_backend_responses.js', 'utf8');

// Replace relative requires with absolute paths on the server
const serverScript = scriptContent
  .replace("require('../admin/backend/config')", "require('/var/www/Lup/admin/backend/config')")
  .replace("require('../admin/backend/server/admin/admin.model')", "require('/var/www/Lup/admin/backend/server/admin/admin.model')");

const conn = new Client();
conn.on('ready', () => {
  console.log("SSH connected. Executing on server...");
  conn.exec("cat << 'EOF' > /var/www/Lup/admin/backend/test_responses.js\n" + serverScript + "\nEOF\n/root/.nvm/versions/node/v18.20.2/bin/node /var/www/Lup/admin/backend/test_responses.js && rm /var/www/Lup/admin/backend/test_responses.js", (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
          .on('data', (data) => process.stdout.write(data))
          .stderr.on('data', (data) => process.stderr.write(data));
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'Munna@301Vps',
});
