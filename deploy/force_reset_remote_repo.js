const { Client } = require('ssh2');
const { execSync } = require('child_process');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DEPLOY_BRANCH = execSync('git branch --show-current', {
  cwd: ROOT_DIR,
  encoding: 'utf8',
}).trim();

const conn = new Client();

const command = [
  'cd /var/www/Lup',
  'CURRENT_REMOTE_URL=$(git remote get-url origin)',
  'if printf "%s" "$CURRENT_REMOTE_URL" | grep -Eq \'^https://([^@/]+@)?github.com/\'; then FIXED_REMOTE_URL=$(printf "%s" "$CURRENT_REMOTE_URL" | sed -E \'s#^https://([^@/]+@)?github.com/(.+)$#git@github-lup:\\2#\'); git remote set-url origin "$FIXED_REMOTE_URL"; elif printf "%s" "$CURRENT_REMOTE_URL" | grep -Eq \'^git@github.com:\'; then FIXED_REMOTE_URL=$(printf "%s" "$CURRENT_REMOTE_URL" | sed -E \'s#^git@github.com:(.+)$#git@github-lup:\\1#\'); git remote set-url origin "$FIXED_REMOTE_URL"; fi',
  `git fetch origin ${DEPLOY_BRANCH}`,
  `git checkout ${DEPLOY_BRANCH}`,
  `git reset --hard origin/${DEPLOY_BRANCH}`,
  'git clean -fd',
  'git status --short --branch',
].join(' && ');

conn
  .on('ready', () => {
    conn.exec(command, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          conn.end();
          process.exitCode = code || 0;
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => process.stderr.write(data.toString()));
    });
  })
  .on('error', (err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#',
  });
