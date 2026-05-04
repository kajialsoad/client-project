const { execSync } = require('child_process');

console.log('=== Finding Node and PM2 ===\n');

const commands = [
    'source ~/.bashrc',
    'which node',
    'which npm',
    'find /root -name pm2 2>/dev/null | head -5',
    'find /usr -name pm2 2>/dev/null | head -5',
    'ls -la /root/.nvm/versions/node/*/bin/pm2 2>/dev/null || echo "Not in .nvm"'
];

const sshCommand = `ssh root@admin.luplive.com "${commands.join(' ; ')}"`;

try {
    execSync(sshCommand, { stdio: 'inherit' });
} catch (error) {
    console.error('Error:', error.message);
}